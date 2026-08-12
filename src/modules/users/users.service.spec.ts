import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { DRIZZLE_DB } from '../../database/database.service';
import { TracingService } from '../../tracing/tracing.service';
import { MetricsService } from '../../metrics/metrics.service';

describe('UsersService', () => {
  let service: UsersService;
  let mockDb: any;
  let mockTracingService: any;
  let mockMetricsService: any;

  beforeEach(async () => {
    mockDb = {
      query: {
        users: {
          findFirst: jest.fn(),
        },
      },
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      returning: jest.fn(),
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      offset: jest.fn(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
    };

    mockTracingService = {
      withSpan: jest.fn((name, fn) => {
        const mockSpan = {
          setAttribute: jest.fn(),
          setAttributes: jest.fn(),
        };
        return fn(mockSpan);
      }),
    };

    mockMetricsService = {
      startDbTimer: jest.fn().mockReturnValue(jest.fn()),
      endDbTimer: jest.fn(),
      incrementActiveUsers: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: DRIZZLE_DB,
          useValue: mockDb,
        },
        {
          provide: TracingService,
          useValue: mockTracingService,
        },
        {
          provide: MetricsService,
          useValue: mockMetricsService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates a user when email is unique', async () => {
      mockDb.query.users.findFirst.mockResolvedValue(null);
      const created = { id: 'uuid-1', name: 'Alice', email: 'alice@test.com' };
      mockDb.returning.mockResolvedValue([created]);

      const result = await service.create({
        name: 'Alice',
        email: 'alice@test.com',
      });

      expect(result).toEqual(created);
      expect(mockMetricsService.incrementActiveUsers).toHaveBeenCalled();
      expect(mockTracingService.withSpan).toHaveBeenCalledWith(
        'users.create',
        expect.any(Function),
      );
    });

    it('throws ConflictException if email exists', async () => {
      mockDb.query.users.findFirst.mockResolvedValue({
        id: 'uuid-1',
        email: 'alice@test.com',
      });

      await expect(
        service.create({ name: 'Alice', email: 'alice@test.com' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('returns a user by ID', async () => {
      const user = { id: 'uuid-1', name: 'Alice' };
      mockDb.query.users.findFirst.mockResolvedValue(user);

      const result = await service.findOne('uuid-1');
      expect(result).toEqual(user);
    });

    it('throws NotFoundException if user does not exist', async () => {
      mockDb.query.users.findFirst.mockResolvedValue(null);

      await expect(service.findOne('non-existent-uuid')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('deletes existing user successfully', async () => {
      mockDb.query.users.findFirst.mockResolvedValue({ id: 'uuid-1' });
      mockDb.where.mockResolvedValue(undefined);

      const result = await service.remove('uuid-1');
      expect(result).toEqual({ success: true, message: 'User uuid-1 deleted' });
    });
  });
});
