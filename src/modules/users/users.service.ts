import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { eq, ilike, desc, asc, count } from 'drizzle-orm';
import { DRIZZLE_DB, DrizzleDb } from '../../database/database.service';
import { users } from '../../database/schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { TracingService } from '../../tracing/tracing.service';
import { MetricsService } from '../../metrics/metrics.service';

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly tracingService: TracingService,
    private readonly metricsService: MetricsService,
  ) {}

  async create(dto: CreateUserDto) {
    return this.tracingService.withSpan('users.create', async (span) => {
      span.setAttribute('user.email', dto.email);

      // Check for duplicate email
      const existing = await this.db.query.users.findFirst({
        where: eq(users.email, dto.email),
      });
      if (existing) {
        throw new ConflictException(
          `User with email "${dto.email}" already exists`,
        );
      }

      const end = this.metricsService.startDbTimer('insert', 'users');
      try {
        const [user] = await this.db
          .insert(users)
          .values({ name: dto.name, email: dto.email, bio: dto.bio })
          .returning();

        this.metricsService.endDbTimer(end, 'success');
        this.metricsService.incrementActiveUsers();

        span.setAttribute('user.id', user.id);
        this.logger.log(`Created user: ${user.id}`);
        return user;
      } catch (err) {
        this.metricsService.endDbTimer(end, 'error');
        throw err;
      }
    });
  }

  async findAll(query: PaginationQuery = {}) {
    return this.tracingService.withSpan('users.findAll', async (span) => {
      const {
        page = 1,
        limit = 10,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;
      const offset = (page - 1) * limit;

      span.setAttributes({
        'query.page': page,
        'query.limit': limit,
        'query.search': search || '',
      });

      const filter = search ? ilike(users.name, `%${search}%`) : undefined;
      const sortField = sortBy === 'name' ? users.name : users.createdAt;
      const orderFn = sortOrder === 'asc' ? asc(sortField) : desc(sortField);

      const end = this.metricsService.startDbTimer('select', 'users');
      try {
        const [{ total }] = await this.db
          .select({ total: count() })
          .from(users)
          .where(filter);

        const data = await this.db
          .select()
          .from(users)
          .where(filter)
          .orderBy(orderFn)
          .limit(limit)
          .offset(offset);

        this.metricsService.endDbTimer(end, 'success');

        const totalItems = Number(total);
        const totalPages = Math.ceil(totalItems / limit);

        return {
          data,
          meta: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        };
      } catch (err) {
        this.metricsService.endDbTimer(end, 'error');
        throw err;
      }
    });
  }

  async findOne(id: string) {
    return this.tracingService.withSpan('users.findOne', async (span) => {
      span.setAttribute('user.id', id);

      const end = this.metricsService.startDbTimer('select', 'users');
      const user = await this.db.query.users.findFirst({
        where: eq(users.id, id),
      });
      this.metricsService.endDbTimer(end, user ? 'success' : 'error');

      if (!user) throw new NotFoundException(`User "${id}" not found`);
      return user;
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    return this.tracingService.withSpan('users.update', async (span) => {
      span.setAttribute('user.id', id);
      await this.findOne(id);

      if (dto.email) {
        const conflict = await this.db.query.users.findFirst({
          where: eq(users.email, dto.email),
        });
        if (conflict && conflict.id !== id) {
          throw new ConflictException(`Email "${dto.email}" is already taken`);
        }
      }

      const end = this.metricsService.startDbTimer('update', 'users');
      const [updated] = await this.db
        .update(users)
        .set({ ...dto, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      this.metricsService.endDbTimer(end, 'success');

      this.logger.log(`Updated user: ${id}`);
      return updated;
    });
  }

  async remove(id: string) {
    return this.tracingService.withSpan('users.remove', async (span) => {
      span.setAttribute('user.id', id);
      await this.findOne(id);

      const end = this.metricsService.startDbTimer('delete', 'users');
      await this.db.delete(users).where(eq(users.id, id));
      this.metricsService.endDbTimer(end, 'success');

      this.logger.log(`Deleted user: ${id}`);
      return { success: true, message: `User ${id} deleted` };
    });
  }
}
