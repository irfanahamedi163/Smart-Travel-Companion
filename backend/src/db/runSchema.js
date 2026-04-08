import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const useSqlite = process.env.USE_SQLITE === "true" || (process.env.DATABASE_URL || "").startsWith("sqlite:");

async function runSchema() {
  if (useSqlite) {
    const Database = (await import("better-sqlite3")).default;
    const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, "..", "..", "data", "travelmate.db");
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const db = new Database(dbPath);
    const schema = fs.readFileSync(path.join(__dirname, "schema-sqlite.sql"), "utf8");
    db.exec(schema);
    db.close();
    console.log("SQLite schema applied successfully at", dbPath);
    return;
  }
  const pool = (await import("./pool.js")).default;
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const client = await pool.connect();
  try {
    await client.query(schema);
    console.log("PostgreSQL schema applied successfully.");
  } finally {
    client.release();
    await pool.end();
  }
}

runSchema().catch((err) => {
  console.error("Schema error:", err);
  process.exit(1);
});
