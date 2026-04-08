import bcrypt from "bcryptjs";
import pool from "./pool.js";

const ADMIN_EMAIL = "ahamedirfan094@gmail.com";
const ADMIN_PASSWORD = "irfan163";

async function seedAdmin() {
  const client = await pool.connect();
  try {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await client.query(
      `INSERT INTO users (email, password_hash, role, name)
       VALUES ($1, $2, 'admin', 'Admin')
       ON CONFLICT (email) DO UPDATE SET password_hash = $2, role = 'admin'`,
      [ADMIN_EMAIL, hash]
    );
    console.log("Admin user seeded:", ADMIN_EMAIL);
  } finally {
    client.release();
    await pool.end();
  }
}

seedAdmin().catch((e) => {
  console.error(e);
  process.exit(1);
});
