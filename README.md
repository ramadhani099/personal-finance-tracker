# Personal Finance Tracker

[![Tests](https://github.com/ramadhani099/personal-finance-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/ramadhani099/personal-finance-tracker/actions/workflows/tests.yml)

A full stack web app to track income, expenses, monthly budgets and savings goals.

**Live demo:** https://personal-finance-tracker-app-five.vercel.app

> The demo runs on free tiers. The first request after a period of inactivity can take a few seconds while the database wakes up.

## Screenshots

<p align="center">
  <img src="docs/screenshots/dashboard-dark.png" alt="Dashboard (dark)" width="48%">
  <img src="docs/screenshots/dashboard-light.png" alt="Dashboard (light)" width="48%">
</p>
<p align="center">
  <img src="docs/screenshots/analytics.png" alt="Analytics" width="48%">
  <img src="docs/screenshots/history.png" alt="History" width="48%">
</p>
<p align="center">
  <img src="docs/screenshots/goals.png" alt="Savings goals" width="48%">
  <img src="docs/screenshots/goal-detail.png" alt="Goal detail with deposit history" width="48%">
</p>
<p align="center">
  <img src="docs/screenshots/login.png" alt="Login" width="48%">
  <img src="docs/screenshots/mobile.png" alt="Mobile" width="25%">
</p>

## Features

- **Authentication**: register, login, logout with Laravel Sanctum tokens
- **Dashboard**: total balance, monthly income/expense, savings goals shortcut, recent transactions
- **Transactions**: create (dedicated page), edit, delete, search, filter by type/date/category, pagination
- **Export**: download transactions as CSV (protected against CSV injection)
- **Categories**: income and expense categories, with safe delete (blocked while in use)
- **Budgets**: monthly budget per expense category with progress bars
- **Savings Goals**: set a target amount and optional deadline, add deposits,
  see the remaining amount, time left and a full deposit history per goal
- **Analytics**: expense breakdown by category (donut chart) and 12-month income/expense trend
- **Settings**: update name, email and password from a simple menu
- **UX**: dark/light mode, sidebar on desktop and bottom navigation with a
  center "add" button on mobile, auto-formatted money input (`1.000.000`),
  toast notifications, delete confirmation, skeleton loading

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React, Vite, React Router, Axios, Tailwind CSS v4, Recharts, Lucide |
| Backend  | Laravel, Laravel Sanctum, Eloquent ORM |
| Database | PostgreSQL |

## Project Structure

```
personal-finance-tracker/
├── backend/    # Laravel REST API
├── frontend/   # React single page app
└── docs/       # Screenshots and documentation
```

## Getting Started

### Prerequisites

PHP 8.4+, Composer, Node.js 20+, PostgreSQL 15+ (for example via Postgres.app on macOS).

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create an empty PostgreSQL database (for example `createdb finance_tracker`), then set
your database credentials in `backend/.env` (`DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`,
`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`). Then run:

```bash
php artisan migrate
php artisan serve
```

The API runs at `http://127.0.0.1:8000`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. The API address is configured through
`VITE_API_URL` in `frontend/.env`.

## Deployment

```
Browser → Frontend (Vercel) → Laravel API (Vercel) → PostgreSQL (Neon)
```

| Part     | Host | Notes |
|----------|------|-------|
| Frontend | Vercel | Static Vite build, SPA rewrite in `frontend/vercel.json` |
| Backend  | Vercel (serverless PHP) | `backend/vercel.json`, entry point `backend/api/index.php` |
| Database | Neon (PostgreSQL) | Free tier, scales to zero when idle |
| CI       | GitHub Actions | 17 backend tests on a real PostgreSQL service container |

Environment variables (set in the Vercel dashboard, never committed):

- Backend: `APP_KEY`, `DB_*`, `API_PREFIX=v1`, `CORS_ALLOWED_ORIGINS` (the frontend URL)
- Frontend: `VITE_API_URL` (the backend URL including the prefix)

Production runs on a read-only filesystem, so cache, session and view paths
are pointed to `/tmp` or the `array` driver, and logs go to stderr.

## API Overview

All endpoints are prefixed with `/api` locally (configurable via `API_PREFIX`;
the hosted demo uses `/v1`). Endpoints marked with a lock require
the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Create an account | |
| POST | `/login` | Login and get a token | |
| POST | `/logout` | Revoke the current token | 🔒 |
| GET | `/user` | Current user | 🔒 |
| PUT | `/user` | Update profile | 🔒 |
| PUT | `/user/password` | Change password | 🔒 |
| GET, POST | `/categories` | List / create categories | 🔒 |
| PUT, DELETE | `/categories/{id}` | Update / delete a category | 🔒 |
| GET, POST | `/transactions` | List (search, filters, pagination) / create | 🔒 |
| GET | `/transactions/export` | Download CSV | 🔒 |
| GET, PUT, DELETE | `/transactions/{id}` | Show / update / delete | 🔒 |
| GET, POST | `/budgets` | List by month / create | 🔒 |
| PUT, DELETE | `/budgets/{id}` | Update / delete a budget | 🔒 |
| GET, POST | `/goals` | List / create savings goals | 🔒 |
| GET, PUT, DELETE | `/goals/{id}` | Show / update / delete a goal | 🔒 |
| POST | `/goals/{id}/deposit` | Add a deposit (updates the saved amount atomically) | 🔒 |
| GET | `/goals/{id}/deposits` | Deposit history of a goal (newest first) | 🔒 |
| GET | `/dashboard` | Monthly summary and recent transactions | 🔒 |
| GET | `/analytics` | Category breakdown and monthly trend | 🔒 |

## Design Notes

- **Deposit consistency**: adding a goal deposit increments `saved_amount` and
  records a history row inside one database transaction, so the two can never
  get out of sync.
- **Money** is stored as `DECIMAL(15,2)`, never as floating point.
- **Formatted input**: the UI shows `1.000.000`, but state and API requests
  carry raw digits only.
- **Theming**: colors are CSS variables (design tokens), so light and dark mode
  switch without touching component code.

## Security Notes

- Authentication uses Laravel Sanctum personal access tokens.
- Every query starts from the authenticated user, so a user can never read or
  change another user's data (other users' records return `404`).
- Input is validated on the server (`422` on validation errors, `409` on conflicts).
- CSV export neutralizes cells starting with `=`, `+`, `-` or `@`.
- No secrets are committed: `.env` files are ignored and only `.env.example` is provided.
- Set `APP_DEBUG=false` in production so error pages never expose stack traces.

## Author

Built by **Rama** as a learning project to practice full stack development.