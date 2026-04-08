import { Router } from "express";
import pool from "../db/pool.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// GET /api/users/profile – get current user profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, email, role, name, bio, avatar_url, created_at FROM users WHERE id = $1",
      [req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get profile" });
  }
});

// PATCH /api/users/profile – update name, bio (and optionally avatar_url)
router.patch("/profile", authMiddleware, async (req, res) => {
  try {
    const { name, bio, avatar_url } = req.body;
    const result = await pool.query(
      `UPDATE users SET name = COALESCE($1, name), bio = COALESCE($2, bio), avatar_url = COALESCE($3, avatar_url), updated_at = NOW()
       WHERE id = $4 RETURNING id, email, role, name, bio, avatar_url`,
      [name ?? null, bio ?? null, avatar_url ?? null, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
