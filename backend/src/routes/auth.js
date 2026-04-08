import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/pool.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { email, password, role = "user", name } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role, name)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, role, name, created_at`,
      [email.toLowerCase(), passwordHash, role === "admin" ? "admin" : "user", name || null]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(201).json({
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const result = await pool.query(
      "SELECT id, email, password_hash, role, name FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

// POST /api/auth/google – create or find user by email, return token (no password)
router.post("/google", async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    let result = await pool.query(
      "SELECT id, email, role, name FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      await pool.query(
        `INSERT INTO users (email, role, name) VALUES ($1, 'user', $2)
         ON CONFLICT (email) DO NOTHING`,
        [email.toLowerCase(), name || null]
      );
      result = await pool.query(
        "SELECT id, email, role, name FROM users WHERE email = $1",
        [email.toLowerCase()]
      );
    }

    if (result.rows.length === 0) {
      return res.status(500).json({ error: "Could not create or find user" });
    }

    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Google sign-in failed" });
  }
});

// GET /api/auth/me – return current user from token
router.get("/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const result = await pool.query(
      "SELECT id, email, role, name, bio, avatar_url FROM users WHERE id = $1",
      [decoded.userId]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "User not found" });
    }
    res.json(result.rows[0]);
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

export default router;
