# Personal Finance Tracker

A full stack web app to track income, expenses and monthly budgets.
Built with **Laravel** (REST API) and **React**, with token-based authentication
and per-user data isolation.

## Screenshots

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="Dashboard (light)" width="48%">
  <img src="docs/screenshots/dashboard-dark.png" alt="Dashboard (dark)" width="48%">
</p>
<p align="center">
  <img src="docs/screenshots/transactions.png" alt="Transactions" width="85%">
</p>
<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile" width="30%">
</p>

## Features

- **Authentication**: register, login, logout with Laravel Sanctum tokens
- **Dashboard**: total balance, monthly income/expense, recent transactions
- **Transactions**: create, edit, delete, search, filter by type/date/category, pagination
- **Export**: download transactions as CSV (protected against CSV injection)
- **Categories**: income and expense categories, with safe delete (blocked while in use)
- **Budgets**: monthly budget per expense category with progress bars
- **Analytics**: expense breakdown by category and 12-month trend charts
- **Settings**: update profile and change password
- **UX**: dark mode, sidebar on desktop and bottom navigation on mobile,
  toast notifications, skeleton loading

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React, Vite, React Router, Axios, Tailwind CSS, Recharts, Lucide |
| Backend  | Laravel, Laravel Sanctum, Eloquent ORM |
| Database | MySQL |

## Project Structure

```
personal-finance-tracker/
├── backend/    # Laravel REST API
├── frontend/   # React single page app
└── docs/       # Screenshots and documentation
```

## Getting Started

### Prerequisites

PHP 8.2+, Composer, Node.js 20+, MySQL (for example via MAMP or XAMPP).

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create an empty MySQL database (for example `finance_tracker`), then set your
database credentials in `backend/.env` (`DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`,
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

## API Overview

All endpoints are prefixed with `/api`. Endpoints marked with a lock require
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
| GET | `/dashboard` | Monthly summary and recent transactions | 🔒 |
| GET | `/analytics` | Category breakdown and monthly trend | 🔒 |

## Security Notes

- Authentication uses Laravel Sanctum personal access tokens.
- Every query starts from the authenticated user, so a user can never read or
  change another user's data (other users' records return `404`).
- Input is validated on the server (`422` on validation errors, `409` on conflicts).
- CSV export neutralizes cells starting with `=`, `+`, `-` or `@`.
- No secrets are committed: `.env` files are ignored and only `.env.example` is provided.

## Author

Built by **Rama** as a learning project to practice full stack development.