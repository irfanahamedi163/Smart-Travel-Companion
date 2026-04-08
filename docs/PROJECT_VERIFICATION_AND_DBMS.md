# Project Verification & Where to Use DBMS

## 1. Project verification summary

Your **Smart Travel Companion (TravelMate)** app is a React + Vite + Tailwind app with:

- **Auth**: Login (email/password + Google), Signup, role-based access (admin vs user), logout.
- **Admin**: Planners Space (create trip packages), Customer Bookings (view all bookings + Aadhar links).
- **User**: Trip Planner (browse packages, book with Add Organiser), Booked Packages (my bookings), Dashboard, Profile, Expenses, Companions, Community, Nav Alerts.
- **Data persistence today**: Only **localStorage** for:
  - Auth: `authEmail`, `authRole`
  - Trip packages: `plannerPackages`
  - Bookings: `plannerBookings` (includes Aadhar data URLs)
- **Rest**: Mock data (`src/data/mockData.ts`) and in-memory state (e.g. Expenses, Profile name/bio). No backend or database yet.

So the app is **front-end only**; all persistent data is in the browser and is device-specific, not shared across users or devices.

---

## 2. Where you can use a DBMS

A **DBMS (database)** is useful wherever you need **real persistence**, **multi-user/shared data**, **queries**, or **security**. Below are the main places.

### 2.1 Users and authentication (high priority)

**Current:** Email and role in localStorage; one hardcoded admin (ahamedirfan094@gmail.com / irfan163); no real user table.

**With DBMS:**

- **Table(s):** e.g. `users` (id, email, password_hash, role, name, avatar_url, bio, created_at, updated_at).
- **Use:** Real signup (store hashed password + role), login (verify password or Google ID), profile (name, bio, avatar). Role can come from DB instead of localStorage.
- **Benefits:** Secure auth, same account on multiple devices, real profile and roles.

---

### 2.2 Trip packages (high priority)

**Current:** Created in Planners Space, stored in `plannerPackages` in localStorage.

**With DBMS:**

- **Table(s):** e.g. `trip_packages` (id, place_name, budget_type, duration, rooms_included, timing_type, start_date, end_date, custom_timing, total_cost, short_description, created_by_user_id, created_at).
- **Use:** Admin creates/edits/deletes packages via API; Trip Planner and Planners Space read from DB. Same packages for all users and devices.
- **Benefits:** Central list of packages, filtering by place/budget, optional edit/delete, audit (who created what).

---

### 2.3 Bookings (high priority)

**Current:** Stored in `plannerBookings` in localStorage; includes package snapshot, organiser details, and Aadhar data URLs (base64).

**With DBMS:**

- **Table(s):** e.g. `bookings` (id, user_id, package_id, phone_number, male_count, female_count, children_count, organiser_aadhar_path, member_aadhar_path, booked_at).  
  Store Aadhar files in **file storage** (e.g. S3, server disk) and save only file paths/URLs in DB; avoid storing large base64 in DB.
- **Use:** User books → API creates booking and uploads Aadhar files; Customer Bookings (admin) and Booked Packages (user) read from DB. User sees only their bookings (filter by `user_id`).
- **Benefits:** Bookings survive clear cache, shared across devices, admin sees all; file storage keeps DB small and scalable.

---

### 2.4 Expenses (medium priority)

**Current:** `Expenses` page uses `useState` and mock data; new expenses are lost on refresh.

**With DBMS:**

- **Table(s):** e.g. `expenses` (id, user_id, description, amount, category, date, created_at).
- **Use:** Add/update/delete expenses via API; list and charts from DB, keyed by logged-in user.
- **Benefits:** Persistent expense history and accurate totals per user.

---

### 2.5 Profile (medium priority)

**Current:** Name and bio from mockUser + localStorage email; edits are in-memory only.

**With DBMS:**

- **Use:** Profile stored in `users` (or a `profiles` table). Dashboard can show real name and stats from DB.
- **Benefits:** Same profile on all devices; optional avatar upload (path/URL in DB, file in storage).

---

### 2.6 Dashboard, activity, upcoming trips (medium priority)

**Current:** Dashboard uses mockData (stats, recent activity, upcoming trips).

**With DBMS:**

- **Use:** Recent activity from `bookings` and `expenses`; upcoming trips from `bookings` (e.g. by start_date). Stats (e.g. total spent, number of trips) from DB.
- **Benefits:** Real, personalised dashboard instead of static mock data.

---

### 2.7 Companions (lower priority)

**Current:** Static list from mockData.

**With DBMS:**

- **Table(s):** e.g. `companion_profiles` or reuse `users` with preferences; optional `companion_matches` or “travel buddies” table.
- **Use:** Real users as companions, filter by destination/style; optional matching logic and requests.
- **Benefits:** Real companion discovery and connections.

---

### 2.8 Community and alerts (lower priority)

**Current:** Mock data for community posts and travel alerts.

**With DBMS:**

- **Table(s):** e.g. `posts` (id, user_id, content, created_at), `travel_alerts` (id, title, message, type, created_at).
- **Use:** Real posts and alerts; admin can manage alerts.
- **Benefits:** Real community feed and centralised alert management.

---

## 3. Suggested order to introduce DBMS

1. **Users + auth** – so login/signup and roles are real and secure.
2. **Trip packages** – so packages are created and read from DB.
3. **Bookings + file storage for Aadhar** – so bookings and documents are persistent and shared.
4. **Expenses** – so expense data is saved per user.
5. **Profile and dashboard** – then activity and stats from DB.
6. **Companions, community, alerts** – when you want those features to be data-driven.

---

## 4. Tech in use: Node + PostgreSQL

A **Node + PostgreSQL** backend has been added under `backend/`:

- **Stack:** Express, `pg`, bcryptjs, JWT, CORS, dotenv.
- **Database:** PostgreSQL schema in `backend/src/db/schema.sql` (users, trip_packages, bookings, expenses).
- **API:** Auth (register, login, Google, me), users (profile), packages (list/create), bookings (list/create), expenses (list/add/delete).
- **Auth:** Bearer JWT; admin-only routes for creating packages and viewing all bookings.

See **`backend/README.md`** for setup (database, env, `npm run db:init`, `npm run db:seed-admin`, `npm run dev`).  
Next step: connect the React app to this API (e.g. `VITE_API_URL=http://localhost:3001`) and replace localStorage/context with API calls.

- **File storage:** Aadhar uploads can be stored on disk or S3; store only file paths in the `bookings` table (columns already present).
