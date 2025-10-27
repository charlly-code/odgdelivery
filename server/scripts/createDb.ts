import 'dotenv/config';
import mysql from 'mysql2/promise';

async function ensureDatabase(): Promise<void> {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
  const user = process.env.DB_USER ?? 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const database = process.env.DB_NAME ?? 'odb_db';

  const connection = await mysql.createConnection({ host, port, user, password });
  try {
    await connection.query(
      "CREATE DATABASE IF NOT EXISTS `" + database + "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    );
    // eslint-disable-next-line no-console
    console.log(`Database ensured: ${database}`);
  } finally {
    await connection.end();
  }
}

ensureDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to ensure database', err);
    process.exit(1);
  });


