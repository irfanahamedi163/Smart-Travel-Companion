import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, "..", "..", "data", "travelmate.db");
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

/** Convert pg-style $1,$2 placeholders to SQLite ? and expand params (e.g. $2 used twice needs same param twice) */
function pgToSqlite(text, params) {
  const indices = [];
  const sql = text.replace(/\$(\d+)/g, (_, n) => {
    indices.push(parseInt(n, 10) - 1);
    return "?";
  });
  const expanded = indices.map((i) => params[i]);
  return [sql, expanded];
}

/** pg-compatible pool wrapper for SQLite */
const pool = {
  async query(text, params = []) {
    const [sql, expanded] = pgToSqlite(text, params || []);
    const stmt = db.prepare(sql);
    const returnsRows = /^\s*(SELECT|WITH)\s/i.test(text.trim()) || /RETURNING\s/i.test(text);
    if (returnsRows) {
      const rows = expanded.length ? stmt.all(...expanded) : stmt.all();
      return { rows, rowCount: rows.length };
    }
    const info = expanded.length ? stmt.run(...expanded) : stmt.run();
    if (info.changes === undefined) {
      return { rows: [], rowCount: 0 };
    }
    return { rows: [], rowCount: info.changes };
  },
  connect: () => ({
    query: pool.query.bind(pool),
    release: () => {},
  }),
  end: () => db.close(),
};

export default pool;
