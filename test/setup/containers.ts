import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import * as path from 'path';

let pgContainer: StartedPostgreSqlContainer | null = null;

export async function startContainers(): Promise<{
  pgContainer: StartedPostgreSqlContainer;
}> {
  console.log('[Testcontainers] Starting PostgreSQL container...');

  pgContainer = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('observability_test_db')
    .withUsername('test')
    .withPassword('testpassword')
    .start();

  const connectionUri = pgContainer.getConnectionUri();
  console.log(`[Testcontainers] PostgreSQL ready at: ${connectionUri}`);

  // Override env vars so AppModule picks up the test DB
  process.env.DATABASE_URL = connectionUri;
  process.env.NODE_ENV = 'test';
  process.env.SWAGGER_ENABLED = 'false';
  process.env.OTEL_EXPORTER_OTLP_ENDPOINT = 'http://localhost:14317'; // Intentionally unreachable in tests — OTel gracefully no-ops

  return { pgContainer };
}

export async function runMigrations(): Promise<void> {
  console.log('[Testcontainers] Running migrations on test database...');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const db = drizzle(pool);

  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), 'src/database/migrations'),
  });

  await pool.end();
  console.log('[Testcontainers] Migrations completed.');
}

export async function stopContainers(): Promise<void> {
  if (pgContainer) {
    await pgContainer.stop();
    console.log('[Testcontainers] PostgreSQL container stopped.');
  }
}
