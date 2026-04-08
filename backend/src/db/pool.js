import dotenv from "dotenv";
dotenv.config();

const useSqlite = process.env.USE_SQLITE === "true" || (process.env.DATABASE_URL || "").startsWith("sqlite:");

let pool;
if (useSqlite) {
  const sqlitePool = await import("./sqlitePool.js");
  pool = sqlitePool.default;
} else {
  const pg = await import("pg");
  pool = new pg.default.Pool({
    connectionString: process.env.DATABASE_URL,
    ...(process.env.NODE_ENV === "production" && { ssl: { rejectUnauthorized: false } }),
  });
}

export default pool;
