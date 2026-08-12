import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { faker } from '@faker-js/faker';
import * as dotenv from 'dotenv';
import * as schema from './schema';

dotenv.config();

async function seed() {
  const connectionString =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/observability_db';

  console.log('🌱 Starting database seeding...');
  const pool = new Pool({ connectionString, max: 1 });
  const db = drizzle(pool, { schema });

  try {
    console.log('🧹 Clearing existing data...');
    await db.delete(schema.users);

    console.log('👥 Generating 20 realistic users...');
    const userRecords: schema.NewUser[] = [];
    const usedEmails = new Set<string>();

    while (userRecords.length < 20) {
      const email = faker.internet.email().toLowerCase();
      if (!usedEmails.has(email)) {
        usedEmails.add(email);
        userRecords.push({
          name: faker.person.fullName(),
          email,
          bio: faker.person.bio(),
          isActive: faker.datatype.boolean(0.85),
        });
      }
    }

    const inserted = await db
      .insert(schema.users)
      .values(userRecords)
      .returning();
    console.log(`✅ Inserted ${inserted.length} users.`);
    console.log('🎉 Seeding completed!');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
