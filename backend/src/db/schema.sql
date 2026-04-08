-- TravelMate / Smart Travel Companion – PostgreSQL schema
-- Run with: psql -U postgres -d travelmate -f src/db/schema.sql
-- Or use: npm run db:init

-- Users (for auth and profile)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  name VARCHAR(255),
  bio TEXT,
  avatar_url VARCHAR(512),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trip packages (created by admin)
CREATE TABLE IF NOT EXISTS trip_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_name VARCHAR(255) NOT NULL,
  budget_type VARCHAR(20) NOT NULL CHECK (budget_type IN ('Low', 'Medium', 'High')),
  duration VARCHAR(100) NOT NULL,
  rooms_included INTEGER NOT NULL DEFAULT 1,
  timing_type VARCHAR(20) NOT NULL CHECK (timing_type IN ('range', 'custom')),
  start_date DATE,
  end_date DATE,
  custom_timing TEXT,
  total_cost NUMERIC(12, 2) NOT NULL,
  short_description TEXT NOT NULL,
  created_by_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Companion packages (created by admin for group travel)
CREATE TABLE IF NOT EXISTS companion_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_name VARCHAR(255) NOT NULL,
  timing VARCHAR(100) NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL CHECK (vehicle_type IN ('bus', 'car', 'van', 'train')),
  max_seats INTEGER NOT NULL,
  current_bookings INTEGER NOT NULL DEFAULT 0,
  start_date DATE,
  end_date DATE,
  description TEXT,
  created_by_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Companion bookings (users join companion packages)
CREATE TABLE IF NOT EXISTS companion_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  companion_package_id UUID NOT NULL REFERENCES companion_packages(id) ON DELETE CASCADE,
  seats_booked INTEGER NOT NULL DEFAULT 1,
  booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Expenses (per user)
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  description VARCHAR(500) NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  category VARCHAR(50) NOT NULL DEFAULT 'Other',
  date VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_package_id ON bookings(package_id);
CREATE INDEX IF NOT EXISTS idx_bookings_booked_at ON bookings(booked_at DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_trip_packages_place ON trip_packages(place_name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_companion_packages_place ON companion_packages(place_name);
CREATE INDEX IF NOT EXISTS idx_companion_packages_timing ON companion_packages(timing);
CREATE INDEX IF NOT EXISTS idx_companion_bookings_user_id ON companion_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_companion_bookings_package_id ON companion_bookings(companion_package_id);
