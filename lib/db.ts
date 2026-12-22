import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";

// Cached on globalThis so dev-mode HMR and serverless warm starts reuse one pool.
const globalForDb = globalThis as unknown as { __pool?: Pool };

export const pool: Pool = (globalForDb.__pool ??= new Pool({
  connectionString,
  max: 5,
  ssl: connectionString.includes("localhost")
    ? undefined
    : { rejectUnauthorized: false },
}));

export async function query<T>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const res = await pool.query(sql, params);
  return res.rows as T[];
}

export async function get<T>(
  sql: string,
  params: unknown[] = [],
): Promise<T | undefined> {
  return (await query<T>(sql, params))[0];
}

export async function run(sql: string, params: unknown[] = []) {
  return pool.query(sql, params);
}
