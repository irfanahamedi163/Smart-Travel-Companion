import { Router } from "express";
import pool from "../db/pool.js";
import { authMiddleware, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Vehicle capacity mapping
const VEHICLE_CAPACITY = {
  bus: 35,
  car: 4,
  van: 12,
  train: 50
};

// GET /api/companions – list all companion packages (any authenticated user)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, place_name AS "placeName", timing, vehicle_type AS "vehicleType",
              max_seats AS "maxSeats", current_bookings AS "currentBookings",
              start_date AS "startDate", end_date AS "endDate",
              description, created_at AS "createdAt"
       FROM companion_packages ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list companion packages" });
  }
});

// POST /api/companions – create companion package (admin only)
router.post("/", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const {
      placeName,
      timing,
      vehicleType,
      startDate,
      endDate,
      description,
    } = req.body;

    if (!placeName || !timing || !vehicleType) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!VEHICLE_CAPACITY[vehicleType]) {
      return res.status(400).json({ error: "Invalid vehicle type" });
    }

    const maxSeats = VEHICLE_CAPACITY[vehicleType];

    const result = await pool.query(
      `INSERT INTO companion_packages (place_name, timing, vehicle_type, max_seats, start_date, end_date, description, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, place_name AS "placeName", timing, vehicle_type AS "vehicleType",
                 max_seats AS "maxSeats", current_bookings AS "currentBookings",
                 start_date AS "startDate", end_date AS "endDate",
                 description, created_at AS "createdAt"`,
      [
        placeName,
        timing,
        vehicleType,
        maxSeats,
        startDate || null,
        endDate || null,
        description || null,
        req.userId,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create companion package" });
  }
});

// POST /api/companions/:id/book – book seats in companion package
router.post("/:id/book", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { seatsBooked = 1 } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Companion package ID is required" });
    }

    if (seatsBooked < 1) {
      return res.status(400).json({ error: "Seats booked must be at least 1" });
    }

    // Check if package exists and has available seats
    const packageResult = await pool.query(
      "SELECT id, max_seats, current_bookings FROM companion_packages WHERE id = $1",
      [id]
    );

    if (packageResult.rows.length === 0) {
      return res.status(404).json({ error: "Companion package not found" });
    }

    const packageData = packageResult.rows[0];
    const availableSeats = packageData.max_seats - packageData.current_bookings;

    if (availableSeats < seatsBooked) {
      return res.status(400).json({
        error: `Only ${availableSeats} seats available. Cannot book ${seatsBooked} seats.`
      });
    }

    // Check if user already has a booking for this package
    const existingBooking = await pool.query(
      "SELECT id FROM companion_bookings WHERE user_id = $1 AND companion_package_id = $2",
      [req.userId, id]
    );

    if (existingBooking.rows.length > 0) {
      return res.status(400).json({ error: "You have already booked this companion package" });
    }

    // Create booking and update current bookings count
    await pool.query("BEGIN");

    const bookingResult = await pool.query(
      `INSERT INTO companion_bookings (user_id, companion_package_id, seats_booked)
       VALUES ($1, $2, $3)
       RETURNING id, seats_booked, booked_at`,
      [req.userId, id, seatsBooked]
    );

    await pool.query(
      "UPDATE companion_packages SET current_bookings = current_bookings + $1 WHERE id = $2",
      [seatsBooked, id]
    );

    await pool.query("COMMIT");

    res.status(201).json({
      success: true,
      booking: bookingResult.rows[0],
      message: `Successfully booked ${seatsBooked} seat(s)`
    });
  } catch (err) {
    await pool.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Failed to book companion package" });
  }
});

// DELETE /api/companions/:id – delete companion package (admin only)
router.delete("/:id", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Companion package ID is required" });
    }

    const result = await pool.query(
      "DELETE FROM companion_packages WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Companion package not found" });
    }

    res.json({ success: true, id });
  } catch (err) {
    console.error("Delete companion package error:", err);
    // Check for foreign key constraint errors
    if (err.code === "23503") {
      return res.status(409).json({ error: "Cannot delete companion package with associated bookings" });
    }
    res.status(500).json({ error: "Failed to delete companion package" });
  }
});

// GET /api/companions/:id/bookings – get bookings for a companion package (admin only)
router.get("/:id/bookings", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Companion package ID is required" });
    }

    const result = await pool.query(
      `SELECT cb.id, cb.seats_booked, cb.booked_at,
              u.name, u.email
       FROM companion_bookings cb
       JOIN users u ON cb.user_id = u.id
       WHERE cb.companion_package_id = $1
       ORDER BY cb.booked_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get companion bookings" });
  }
});

export default router;