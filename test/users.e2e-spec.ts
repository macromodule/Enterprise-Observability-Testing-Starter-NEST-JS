import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { TransformInterceptor } from '../src/common/interceptors/transform.interceptor';
import { HttpMetricsInterceptor } from '../src/metrics/http-metrics.interceptor';
import { MetricsService } from '../src/metrics/metrics.service';
import {
  startContainers,
  stopContainers,
  runMigrations,
} from './setup/containers';

const request = (app: any) => {
  const reqFn = (supertest as any).default || supertest;
  return reqFn(app);
};

describe('Users Module (E2E — Testcontainers)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // 1. Boot real PostgreSQL Docker container and apply migrations
    await startContainers();
    await runMigrations();

    // 2. Compile AppModule — picks up DATABASE_URL from overridden process.env
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(
      new TransformInterceptor(),
      new HttpMetricsInterceptor(app.get(MetricsService)),
    );

    await app.init();
  }, 90_000); // 90s timeout for container boot + migration

  afterAll(async () => {
    await app.close();
    await stopContainers();
  });

  // ── Health ────────────────────────────────────────────────────────────────

  describe('GET /api/v1/health', () => {
    it('returns 200 with status ok', () =>
      request(app.getHttpServer())
        .get('/api/v1/health')
        .expect(200)
        .expect(({ body }: any) => {
          expect(body.data.status).toBe('ok');
          expect(body.data.services.database.status).toBe('up');
        }));
  });

  // ── Prometheus Metrics ───────────────────────────────────────────────────

  describe('GET /metrics', () => {
    it('exposes prometheus metrics endpoint', () =>
      request(app.getHttpServer())
        .get('/metrics')
        .expect(200)
        .expect(({ text }: any) => {
          expect(text).toContain('http_requests_total');
          expect(text).toContain('http_request_duration_seconds');
          expect(text).toContain('db_query_duration_seconds');
        }));
  });

  // ── Users CRUD ───────────────────────────────────────────────────────────

  describe('POST /api/v1/users', () => {
    it('creates a user and returns 201 with correct shape', () =>
      request(app.getHttpServer())
        .post('/api/v1/users')
        .send({
          name: 'Alice Johnson',
          email: 'alice@test.com',
          bio: 'Engineer',
        })
        .expect(201)
        .expect(({ body }: any) => {
          expect(body.statusCode).toBe(201);
          expect(body.data.id).toBeDefined();
          expect(body.data.email).toBe('alice@test.com');
          expect(body.data.name).toBe('Alice Johnson');
          expect(body.data.isActive).toBe(true);
        }));

    it('returns 409 Conflict when email is duplicated', () =>
      request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'Alice 2', email: 'alice@test.com' })
        .expect(409));

    it('returns 400 when required fields are missing', () =>
      request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'No Email User' })
        .expect(400));

    it('returns 400 when email format is invalid', () =>
      request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'Bad Email', email: 'not-an-email' })
        .expect(400));
  });

  describe('GET /api/v1/users', () => {
    it('returns paginated list with correct meta shape', () =>
      request(app.getHttpServer())
        .get('/api/v1/users?page=1&limit=5')
        .expect(200)
        .expect(({ body }: any) => {
          expect(body.data.data).toBeInstanceOf(Array);
          expect(body.data.meta.page).toBe(1);
          expect(body.data.meta.limit).toBe(5);
          expect(typeof body.data.meta.totalItems).toBe('number');
          expect(typeof body.data.meta.totalPages).toBe('number');
          expect(typeof body.data.meta.hasNextPage).toBe('boolean');
        }));

    it('filters users by search term', () =>
      request(app.getHttpServer())
        .get('/api/v1/users?search=Alice')
        .expect(200)
        .expect(({ body }: any) => {
          expect(body.data.data.length).toBeGreaterThan(0);
          expect(body.data.data[0].name).toContain('Alice');
        }));
  });

  describe('GET /api/v1/users/:id', () => {
    let createdUserId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'Bob Smith', email: 'bob@test.com' });
      createdUserId = res.body.data.id;
    });

    it('returns the correct user by ID', () =>
      request(app.getHttpServer())
        .get(`/api/v1/users/${createdUserId}`)
        .expect(200)
        .expect(({ body }: any) => {
          expect(body.data.id).toBe(createdUserId);
          expect(body.data.email).toBe('bob@test.com');
        }));

    it('returns 404 for unknown UUID', () =>
      request(app.getHttpServer())
        .get('/api/v1/users/00000000-0000-0000-0000-000000000000')
        .expect(404));

    it('returns 400 for non-UUID ID', () =>
      request(app.getHttpServer()).get('/api/v1/users/not-a-uuid').expect(400));
  });

  describe('PATCH /api/v1/users/:id', () => {
    let userId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'Charlie Brown', email: 'charlie@test.com' });
      userId = res.body.data.id;
    });

    it('updates user name successfully', () =>
      request(app.getHttpServer())
        .patch(`/api/v1/users/${userId}`)
        .send({ name: 'Charlie Updated' })
        .expect(200)
        .expect(({ body }: any) => {
          expect(body.data.name).toBe('Charlie Updated');
        }));
  });

  describe('DELETE /api/v1/users/:id', () => {
    it('deletes a user and returns 204', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ name: 'Delete Me', email: 'deleteme@test.com' });
      const id = createRes.body.data.id;

      await request(app.getHttpServer())
        .delete(`/api/v1/users/${id}`)
        .expect(204);

      await request(app.getHttpServer()).get(`/api/v1/users/${id}`).expect(404);
    });
  });
});
