import pg from 'pg';

export const TEST_DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/code_connect_test'; // fictício

export async function truncateUsers() {
  const pool = new pg.Pool({ connectionString: TEST_DATABASE_URL });
  try {
    await pool.query('TRUNCATE TABLE users');
  } finally {
    await pool.end();
  }
}
