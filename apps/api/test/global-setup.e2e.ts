import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

const DEFAULT_URL = 'postgres://postgres:postgres@localhost:5432/code_connect_test'; // credencial fictícia de dev

export default async function setup() {
  process.env.DATABASE_URL ??= DEFAULT_URL;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await migrate(drizzle(pool), { migrationsFolder: './drizzle' });
  } finally {
    await pool.end();
  }
}
