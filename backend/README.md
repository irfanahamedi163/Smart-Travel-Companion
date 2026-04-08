# TravelMate API (Node + SQLite / PostgreSQL)

Backend for the Smart Travel Companion app. Provides REST APIs for auth, users, trip packages, bookings, and expenses.

## Prerequisites

- **Node.js** 18+

**Database:** Uses **SQLite by default** (no extra install). Optionally use **PostgreSQL** instead.

## Setup

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env`:

```bash
# PowerShell
Copy-Item .env.example .env
```

The default `.env` uses **SQLite** (`USE_SQLITE=true`) — works out of the box. For **PostgreSQL**, set `USE_SQLITE=false` and set `DATABASE_URL` to your Postgres connection string.

### 3. Run database schema

```bash
npm run db:init
```

Creates tables: `users`, `trip_packages`, `bookings`, `expenses`. SQLite file: `backend/data/travelmate.db`.

### 5. Seed admin user (optional)

Creates or updates the admin account (email: ahamedirfan094@gmail.com, password: irfan163):

```bash
npm run db:seed-admin
```

### 6. Start the API

```bash
npm run dev
```

API runs at **http://localhost:3001**.

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST   | /api/auth/register | No | Register (email, password, role, name) |
| POST   | /api/auth/login     | No | Login (email, password) |
| POST   | /api/auth/google    | No | Google sign-in (email, name) |
| GET    | /api/auth/me        | Bearer | Current user from token |
| GET    | /api/users/profile  | Bearer | Get my profile |
| PATCH  | /api/users/profile  | Bearer | Update name, bio, avatar_url |
| GET    | /api/packages       | Bearer | List all trip packages |
| POST   | /api/packages       | Bearer (admin) | Create package |
| GET    | /api/bookings       | Bearer | List bookings (admin: all, user: own) |
| POST   | /api/bookings       | Bearer | Create booking |
| GET    | /api/expenses       | Bearer | List my expenses |
| POST   | /api/expenses       | Bearer | Add expense |
| DELETE | /api/expenses/:id   | Bearer | Delete my expense |

**Authentication:** Send `Authorization: Bearer <token>` for protected routes. Login and register return a `token`; use it for subsequent requests.

## Connecting the frontend

In the React app, set the API base URL (e.g. in `.env`):

```env
VITE_API_URL=http://localhost:3001
```

Then replace localStorage/context usage with `fetch(VITE_API_URL + '/api/...')` or an API client, and send the token in the `Authorization` header after login.
