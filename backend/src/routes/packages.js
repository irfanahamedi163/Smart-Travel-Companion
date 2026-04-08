import { Router } from "express";
import pool from "../db/pool.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// GET /api/packages – list all packages (any authenticated user)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, place_name AS "placeName", budget_type AS "budgetType", duration, rooms_included AS "roomsIncluded",
              timing_type AS "timingType", start_date AS "startDate", end_date AS "endDate", custom_timing AS "customTiming",
              total_cost AS "totalCost", short_description AS "shortDescription", created_at AS "createdAt"
       FROM trip_packages ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list packages" });
  }
});

// POST /api/packages – create package (any authenticated user)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      placeName,
      budgetType,
      duration,
      roomsIncluded,
      timingType,
      startDate,
      endDate,
      customTiming,
      totalCost,
      shortDescription,
    } = req.body;

    if (!placeName || !budgetType || !duration || totalCost == null || !shortDescription) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await pool.query(
      `INSERT INTO trip_packages (place_name, budget_type, duration, rooms_included, timing_type, start_date, end_date, custom_timing, total_cost, short_description, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, place_name AS "placeName", budget_type AS "budgetType", duration, rooms_included AS "roomsIncluded",
                 timing_type AS "timingType", start_date AS "startDate", end_date AS "endDate", custom_timing AS "customTiming",
                 total_cost AS "totalCost", short_description AS "shortDescription", created_at AS "createdAt"`,
      [
        placeName,
        budgetType,
        duration,
        Number(roomsIncluded) || 1,
        timingType || "range",
        startDate || null,
        endDate || null,
        customTiming || null,
        Number(totalCost),
        shortDescription,
        req.userId,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create package" });
  }
});

// DELETE /api/packages/:id – delete package
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Package ID is required" });
    }

    const result = await pool.query(
      "DELETE FROM trip_packages WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Package not found" });
    }

    res.json({ success: true, id });
  } catch (err) {
    console.error("Delete package error:", err);
    // Check for foreign key constraint errors
    if (err.code === "23503") {
      return res.status(409).json({ error: "Cannot delete package with associated bookings" });
    }
    res.status(500).json({ error: "Failed to delete package" });
  }
});

export default router;
