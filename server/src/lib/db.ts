import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

export async function createPoolConnection(): Promise<mysql.Pool> {
  if (pool) return pool;
  const host = process.env.DB_HOST ?? 'localhost';
  const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
  const user = process.env.DB_USER ?? 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const database = process.env.DB_NAME ?? 'odb_db';

  pool = mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 10,
    namedPlaceholders: true,
  });
  return pool;
}

export function getPool(): mysql.Pool {
  if (!pool) {
    throw new Error('DB pool not initialized. Call createPoolConnection() first');
  }
  return pool;
}


