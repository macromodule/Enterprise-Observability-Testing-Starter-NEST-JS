import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config();

async function runMigrations() {
  const connectionString =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/observability_db';

  console.log('🔄 Running database migrations...');
  const pool = new Pool({ connectionString, max: 1 });
  const db = drizzle(pool);

  await migrate(db, {
    migrationsFolder: path.join(__dirname, 'migrations'),
  });

  await pool.end();
  console.log('✅ Migrations applied successfully!');
}

runMigrations().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
