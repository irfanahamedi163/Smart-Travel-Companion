import { Router } from "express";
import pool from "../db/pool.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// GET /api/expenses – list current user's expenses
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, description, amount, category, date, created_at AS "createdAt"
       FROM expenses WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list expenses" });
  }
});

// POST /api/expenses – add expense
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { description, amount, category, date } = req.body;
    if (!description || amount == null) {
      return res.status(400).json({ error: "Description and amount required" });
    }
    const result = await pool.query(
      `INSERT INTO expenses (user_id, description, amount, category, date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, description, amount, category, date, created_at AS "createdAt"`,
      [req.userId, description, Number(amount), category || "Other", date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add expense" });
  }
});

// DELETE /api/expenses/:id
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete expense" });
  }
});

export default router;
