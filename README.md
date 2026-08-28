# mHealth

A multi-lingual mobile assistant for maternal health monitoring and education in Rwanda.

## Tech Stack

- **Mobile**: React Native (Expo), TypeScript
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL

## Features (planned)

- Pregnancy tracking
- ANC appointment reminders
- Health tips
- Emergency contacts
- Kinyarwanda support

## Project Structure

```
backend/   → REST API (Express + PostgreSQL)
mobile/    → React Native app (Expo)
docs/      → Project documentation
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or Docker)
- npm

### 1. Clone & configure

```bash
git clone https://github.com/mup-off/mHealth.git
cd mHealth
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials (`DB_USER`, `DB_PASSWORD`, etc.).

### 2. Start the API

```bash
cd backend
npm install
npm run db:migrate
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

### Phase 1 demo

After the backend is running and the mobile app is open:

1. Tap **Create an account** and register with a name, phone number, and password of at least 8 characters.
2. The app stores the JWT securely and opens the read-only profile screen.
3. Sign out, sign in again, and confirm the profile loads.

Phase 1 API endpoints are `POST /api/auth/register`, `POST /api/auth/login`, and protected `GET /api/users/me`.

### Phase 2 demo

After signing in, the dashboard shows the current pregnancy week. Use **Pregnancy tracker** to save the first day of the last period or expected due date, then open **Health tips** to filter advice by week, topic, and English/Kinyarwanda language.

Phase 2 API endpoints are protected `GET/PUT /api/pregnancies/current` and public `GET /api/health-tips?week=12&category=nutrition&language=en`.

### Phase 3 demo

Phase 3 adds health-worker-managed ANC appointments and visit records. Health workers sign in with a `health_worker` role, schedule a visit using a mother's ID and an ISO date such as `2026-09-01T09:00:00Z`, then update its status. Mothers can view appointment details and receive a local reminder 24 hours before a future visit after granting notification permission.

Phase 3 API endpoints include protected `GET /api/appointments`, `GET /api/appointments/:id`, worker-only `POST /api/appointments`, `PATCH /api/appointments/:id`, `POST /api/appointments/:id/visits`, and worker-only `GET /api/users/mothers`.

### Developer checklist

- Copy `.env.example` to `.env` and set `DB_PASSWORD`.
- Ensure local PostgreSQL is running and a database `mubyeyidb` exists.
- Run `cd backend && npm ci && npm run db:migrate && npm run dev` to start the API.
- Start the Expo app with `cd mobile && npm ci && npm start`. Use your machine IP for `EXPO_PUBLIC_API_URL` when testing on device.

### 3. Start the mobile app

```bash
cd mobile
npm install
npm start
```

### Optional: PostgreSQL with Docker

```bash
docker compose up -d
```

## Phase 0 Status

Phase 0 (project setup) is complete. See [docs/PHASE_0.md](docs/PHASE_0.md) for the full checklist and next steps.

## License

TBD
