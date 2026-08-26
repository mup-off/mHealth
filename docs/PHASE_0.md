# Phase 0 — Project Setup

This document tracks the **Phase 0** foundation for mHealth. All items below are implemented in this repository.

## Goals

Establish a working monorepo skeleton so backend, database, and mobile app can be developed in later phases.

## Checklist

| # | Task | Status |
|---|------|--------|
| 1 | Git repository initialized | Done |
| 2 | Monorepo folders: `backend/`, `mobile/`, `docs/` | Done |
| 3 | Environment template (`.env.example`) | Done |
| 4 | PostgreSQL via Docker Compose (optional) | Done |
| 5 | Express + TypeScript API with health check | Done |
| 6 | Database connection pool (`pg`) | Done |
| 7 | SQL migrations + migration runner | Done |
| 8 | Initial schema (`users`, `pregnancies`) | Done |
| 9 | Expo React Native mobile scaffold | Done |
| 10 | Mobile API configuration | Done |
| 11 | Setup documentation | Done |

## Folder Structure

```
mHealth/
├── backend/
│   ├── db/
│   │   ├── migrations/       # SQL migration files
│   │   └── migrate.ts        # Migration runner
│   └── src/
│       ├── config/           # env + database pool
│       ├── routes/           # API routes
│       ├── app.ts            # Express app factory
│       └── index.ts          # Server entry point
├── mobile/
│   ├── app/                  # Expo Router screens
│   └── src/config/           # API URL configuration
├── docs/
│   └── PHASE_0.md            # This file
├── docker-compose.yml        # Optional local PostgreSQL
├── .env.example              # Environment template
└── README.md
```

## Quick Start

### 1. Environment

Copy the template and fill in your PostgreSQL credentials:

```bash
cp .env.example .env
```

Update `DB_USER`, `DB_PASSWORD`, and other values to match your dev database.

### 2. Backend

```bash
cd backend
npm install
npm run db:migrate
npm run dev
```

Verify: [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 3. Mobile (optional for Phase 0 verification)

```bash
cd mobile
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` in `.env` to your machine IP when testing on a physical device.

### 4. Docker PostgreSQL (alternative to external DB)

```bash
docker compose up -d
```

Uses the same `.env` values for `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.

## API Endpoints (Phase 0)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | API welcome message |
| GET | `/api/health` | Service + database connectivity check |

## Phase 1 Status

Phase 1 authentication is implemented:

- `002_auth_users.sql` adds password storage to the existing users table.
- `POST /api/auth/register` creates an account and returns a JWT.
- `POST /api/auth/login` verifies the phone and bcrypt password.
- `GET /api/users/me` returns the authenticated user's read-only profile.
- The mobile app provides splash, login, registration, secure token storage, profile, and sign out screens.

Demo: register a new user, sign in, and view the profile screen.

## Phase 2 Status

Phase 2 pregnancy tracking and health tips are implemented:

- `003_health_tips.sql` creates `health_tips`, indexes its filters, and seeds 40 weeks across four categories in English and Kinyarwanda.
- `GET /api/health-tips` supports `week`, `category`, and `language` filters.
- Authenticated `GET/PUT /api/pregnancies/current` stores and reads pregnancy dates.
- Mobile dashboard, tracker, and health tips screens are available after login.
- Static dashboard, tracker, and tips UI strings support English/Kinyarwanda switching.

Demo: sign in, save pregnancy dates, view the current week on the dashboard, and filter health tips.

## Next Phases

- **Phase 1**: User registration & authentication (JWT)
- **Phase 2**: Pregnancy profile & ANC tracking
- **Phase 3**: Reminders & notifications
- **Phase 4**: Health tips & emergency contacts
- **Phase 5**: Kinyarwanda / multi-language support
