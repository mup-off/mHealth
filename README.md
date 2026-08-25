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
