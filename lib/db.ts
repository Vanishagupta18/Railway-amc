import mysql from 'mysql2/promise';
import type { QueryResult, FieldPacket } from 'mysql2';

declare global {
  // eslint-disable-next-line no-var
  var _mysqlPool: mysql.Pool | undefined;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'railway_amc',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });
}

const pool: mysql.Pool = global._mysqlPool ?? createPool();

if (process.env.NODE_ENV !== 'production') {
  global._mysqlPool = pool;
}

export default pool;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SqlParams = any[];

export async function query<T = unknown>(
  sql: string,
  params?: SqlParams
): Promise<T> {
  let result: [QueryResult, FieldPacket[]];
  if (params !== undefined) {
    result = await pool.execute(sql, params);
  } else {
    result = await pool.execute(sql);
  }
  return result[0] as T;
}
