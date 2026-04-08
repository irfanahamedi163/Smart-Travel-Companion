import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import packagesRoutes from "./routes/packages.js";
import bookingsRoutes from "./routes/bookings.js";
import expensesRoutes from "./routes/expenses.js";
import companionsRoutes from "./routes/companions.js";
import pool from "./db/pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// Optional: serve uploaded Aadhar files from uploads/
const uploadsDir = process.env.UPLOADS_DIR || "uploads";
app.use("/uploads", express.static(path.join(__dirname, "..", uploadsDir)));

app.get("/", (_, res) => res.json({ name: "TravelMate API", version: "1.0", docs: "See /health and /api/*" }));
app.get("/health", (_, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/packages", packagesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/expenses", expensesRoutes);
app.use("/api/companions", companionsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected.");
  } catch (e) {
    console.warn("PostgreSQL connection failed. Set DATABASE_URL and run schema.", e.message);
  }
  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
  });
}

start();
