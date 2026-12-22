import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");

const pool = new pg.Pool({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await pool.query(
  readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"),
);
console.log("schema applied");
await pool.end();
