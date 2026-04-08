import { Router } from "express";
import pool from "../db/pool.js";
import { authMiddleware } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

function rowToBooking(row) {
  const snapshot = typeof row.packageSnapshot === "string" ? JSON.parse(row.packageSnapshot || "{}") : row.packageSnapshot;
  const path1 = row.organiserAadharPath;
  const path2 = row.memberAadharPath;
  return {
    id: row.id,
    packageId: row.packageId,
    packageSnapshot: snapshot,
    organiser: {
      registeredEmail: row.registeredEmail,
      maleCount: Number(row.maleCount) ?? 0,
      femaleCount: Number(row.femaleCount) ?? 0,
      childrenCount: Number(row.childrenCount) ?? 0,
      phoneNumber: row.phoneNumber,
      organiserAadharName: row.organiserAadharName ?? "",
      memberAadharName: row.memberAadharName ?? "",
      organiserAadharPath: path1,
      memberAadharPath: path2,
      organiserAadharData: path1?.startsWith("data:") ? path1 : undefined,
      memberAadharData: path2?.startsWith("data:") ? path2 : undefined,
    },
    bookedAt: row.bookedAt,
  };
}

// GET /api/bookings – list bookings (admin: all, user: own)
router.get("/", authMiddleware, async (req, res) => {
  try {
    if (req.userRole === "admin") {
      const result = await pool.query(
        `SELECT b.id, b.package_id AS "packageId", b.registered_email AS "registeredEmail",
                b.male_count AS "maleCount", b.female_count AS "femaleCount", b.children_count AS "childrenCount",
                b.phone_number AS "phoneNumber", b.organiser_aadhar_name AS "organiserAadharName", b.member_aadhar_name AS "memberAadharName",
                b.organiser_aadhar_path AS "organiserAadharPath", b.member_aadhar_path AS "memberAadharPath",
                b.package_snapshot AS "packageSnapshot", b.booked_at AS "bookedAt"
         FROM bookings b ORDER BY b.booked_at DESC`
      );
      return res.json(result.rows.map(rowToBooking));
    }
    const result = await pool.query(
      `SELECT id, package_id AS "packageId", registered_email AS "registeredEmail",
              male_count AS "maleCount", female_count AS "femaleCount", children_count AS "childrenCount",
              phone_number AS "phoneNumber", organiser_aadhar_name AS "organiserAadharName", member_aadhar_name AS "memberAadharName",
              organiser_aadhar_path AS "organiserAadharPath", member_aadhar_path AS "memberAadharPath",
              package_snapshot AS "packageSnapshot", booked_at AS "bookedAt"
       FROM bookings WHERE user_id = $1 ORDER BY booked_at DESC`,
      [req.userId]
    );
    res.json(result.rows.map(rowToBooking));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to list bookings" });
  }
});

// POST /api/bookings – create booking
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { packageId, packageSnapshot, organiser } = req.body;
    if (!packageId || !packageSnapshot || !organiser || !organiser.phoneNumber) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const {
      registeredEmail,
      maleCount,
      femaleCount,
      childrenCount,
      phoneNumber,
      organiserAadharName,
      memberAadharName,
      organiserAadharPath,
      memberAadharPath,
      organiserAadharData,
      memberAadharData,
    } = organiser;
    const aadharPath1 = organiserAadharPath || organiserAadharData || null;
    const aadharPath2 = memberAadharPath || memberAadharData || null;

    const result = await pool.query(
      `INSERT INTO bookings (user_id, package_id, registered_email, male_count, female_count, children_count, phone_number,
                             organiser_aadhar_name, member_aadhar_name, organiser_aadhar_path, member_aadhar_path, package_snapshot)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id, package_id AS "packageId", package_snapshot AS "packageSnapshot", booked_at AS "bookedAt"`,
      [
        req.userId,
        packageId,
        registeredEmail || req.userEmail || "",
        Number(maleCount) || 0,
        Number(femaleCount) || 0,
        Number(childrenCount) || 0,
        phoneNumber,
        organiserAadharName || null,
        memberAadharName || null,
        aadharPath1,
        aadharPath2,
        JSON.stringify(packageSnapshot),
      ]
    );
    const row = result.rows[0];
    res.status(201).json({
      id: row.id,
      packageId: row.packageId,
      packageSnapshot: typeof row.packageSnapshot === "object" ? row.packageSnapshot : JSON.parse(row.packageSnapshot || "{}"),
      bookedAt: row.bookedAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create booking" });
  }
});

// DELETE /api/bookings/:id – delete booking (admin: any, user: own only)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Admins can delete any booking, users can only delete their own
    if (req.userRole === "admin") {
      const result = await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Booking not found" });
      }
      return res.json({ success: true });
    }
    
    // Regular users can only delete their own bookings
    const result = await pool.query(
      "DELETE FROM bookings WHERE id = $1 AND user_id = $2",
      [id, req.userId]
    );
    
    if (result.rowCount === 0) {
      return res.status(403).json({ error: "Not authorized to delete this booking" });
    }
    
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete booking" });
  }
});

export default router;
