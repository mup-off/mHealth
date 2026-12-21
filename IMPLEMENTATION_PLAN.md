# MubyeyiCare — Implementation Plan

**MubyeyiCare: A Maternal Health Mobile Assistant for Rwanda**

A phased implementation roadmap for a final-year Computer Science project. Build and demo incrementally — each phase should produce something testable and documentable.

---

## Table of Contents

1. [Project Vision & Scope](#1-project-vision--scope)
2. [Recommended Tech Stack](#2-recommended-tech-stack-refined)
3. [High-Level Architecture](#3-high-level-architecture)
4. [Repository & Folder Structure](#4-repository--folder-structure)
5. [Database Design (PostgreSQL)](#5-database-design-postgresql)
6. [API Design (REST)](#6-api-design-rest)
7. [Mobile App — Screen-by-Screen Plan](#7-mobile-app--screen-by-screen-plan)
8. [Core Business Logic](#8-core-business-logic)
9. [Phased Implementation Schedule](#9-phased-implementation-schedule)
10. [Testing Strategy](#10-testing-strategy)
11. [Security Checklist](#11-security-checklist)
12. [Deployment Guide](#12-deployment-guide-outline)
13. [API Documentation Deliverable](#13-api-documentation-deliverable)
14. [Dissertation Report Structure](#14-dissertation-report-structure)
15. [Module Build Order](#15-module-build-order-summary)
16. [Immediate Next Steps](#16-immediate-next-steps-start-here)
17. [Risk Register](#17-risk-register)

---



## 1. Project Vision & Scope



### Problem

Pregnant women in Rwanda need localized maternal health guidance, ANC reminders, emergency contacts, and a way to ask health questions in **Kinyarwanda** and **English**.

### Solution

A **React Native mobile app** + **Node.js/Express REST API** + **PostgreSQL**, with an **Admin/Health Worker dashboard** for content and user management.

### MVP Boundary (Recommended for v1)

- Full Mother flow (register → track → appointments → tips → chat → emergency)
- Admin CRUD for tips, contacts, appointments, chatbot knowledge base
- Push/local reminders (start with **local notifications**; FCM in Phase 2)
- Chat: **rule-based FAQ** first; optional LLM integration later



### Out of Scope for v1 (Document as Future Work)

- Real-time video with clinicians
- SMS gateway integration (MTN/Airtel)
- Offline-first sync
- ML-based symptom diagnosis

---



## 2. Recommended Tech Stack (Refined)


| Layer         | Choice                                                   | Why                                                  |
| ------------- | -------------------------------------------------------- | ---------------------------------------------------- |
| Mobile        | React Native + TypeScript                                | Cross-platform, good for final-year demo             |
| Navigation    | React Navigation v6                                      | Standard, typed routes                               |
| HTTP          | Axios + interceptors                                     | JWT refresh, error handling                          |
| State         | Zustand or React Context                                 | Simple; Redux only if you need it                    |
| Forms         | React Hook Form + Zod                                    | Validation on client                                 |
| Backend       | Node.js + Express + TypeScript                           | Type safety end-to-end                               |
| ORM           | **Prisma** or **Knex**                                   | Safer queries than raw SQL; Prisma is faster to ship |
| Auth          | JWT (access + optional refresh)                          | Matches requirements                                 |
| Validation    | Zod (backend)                                            | Shared schemas possible                              |
| DB            | PostgreSQL 15+                                           | As specified                                         |
| i18n          | `i18next` + JSON locale files                            | EN + Kinyarwanda                                     |
| Notifications | `@notifee/react-native` or Expo Notifications            | ANC reminders                                        |
| Admin UI      | React Native Admin screens **or** simple React web admin | Pick one; web admin is easier for reports            |




### Original Stack (As Specified)

**Frontend:** React Native, TypeScript, React Navigation, Axios

**Backend:** Node.js, Express.js, JWT Authentication, REST API

**Database:** PostgreSQL

**Development Tools:** VS Code, Git and GitHub

---



## 3. High-Level Architecture

```mermaid
flowchart TB
    subgraph Mobile["React Native App"]
        MotherUI[Mother Screens]
        AdminUI[Admin Screens]
        i18n[i18n EN / RW]
    end

    subgraph API["Express REST API"]
        Auth[Auth Middleware]
        Routes[Route Modules]
        Services[Service Layer]
        Validators[Zod Validators]
    end

    subgraph Data["PostgreSQL"]
        Users[(users)]
        Appts[(appointments)]
        Tips[(health_tips)]
        Contacts[(emergency_contacts)]
        Chat[(chatbot_questions)]
        Symptoms[(symptoms)]
        ANC[(anc_visits)]
    end

    Mobile -->|HTTPS + JWT| API
    Auth --> Routes --> Services --> Data
```





### Request Flow

```
Route → validate → controller → service → DB → standardized JSON response
```

---



## 4. Repository & Folder Structure



### Monorepo Layout (Recommended)

```
mubyeyicare/
├── mobile/                 # React Native app
├── backend/                # Express API
├── database/               # SQL migrations & seeds
├── docs/                   # API docs, ERD, deployment
├── .github/workflows/      # CI
└── README.md
```



### Backend Structure

```
backend/
├── src/
│   ├── config/             # env, db connection
│   ├── middleware/         # auth, errorHandler, validate
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts
│   │   ├── users/
│   │   ├── appointments/
│   │   ├── healthTips/
│   │   ├── emergencyContacts/
│   │   ├── ancVisits/
│   │   ├── symptoms/
│   │   └── chat/
│   ├── utils/              # jwt, bcrypt, pagination
│   ├── types/
│   └── app.ts
├── prisma/                 # if using Prisma
├── tests/
├── .env.example
└── package.json
```



### Mobile Structure

```
mobile/
├── src/
│   ├── api/                # axios client, endpoints
│   ├── navigation/         # RootNavigator, AuthStack, MainTabs
│   ├── screens/
│   │   ├── auth/
│   │   ├── home/
│   │   ├── tracker/
│   │   ├── appointments/
│   │   ├── health/
│   │   ├── nutrition/
│   │   ├── emergency/
│   │   ├── chat/
│   │   ├── profile/
│   │   └── admin/
│   ├── components/         # Button, Card, Input, WeekBadge
│   ├── hooks/
│   ├── store/              # auth, user state
│   ├── i18n/               # en.json, rw.json
│   ├── theme/              # colors, typography (accessible)
│   └── utils/              # pregnancy week calculator
├── App.tsx
└── package.json
```



### Local PostgreSQL Setup (No Docker)

Use a **native PostgreSQL installation** on your machine for development — no Docker or containers.

#### Install PostgreSQL (Windows)

1. Download the installer from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. Run the installer; note the **port** (default `5432`) and **postgres superuser password**
3. Keep **pgAdmin 4** selected (optional but useful for browsing tables)
4. Add PostgreSQL `bin` to PATH if the installer did not (e.g. `C:\Program Files\PostgreSQL\16\bin`)

Verify installation:

```powershell
psql --version
```



#### Create the project database

Open **SQL Shell (psql)** or PowerShell:

```powershell
psql -U postgres
```

```sql
CREATE DATABASE mubyeyicare;
CREATE USER mubyeyicare_user WITH ENCRYPTED PASSWORD 'your_dev_password';
GRANT ALL PRIVILEGES ON DATABASE mubyeyicare TO mubyeyicare_user;
\c mubyeyicare
GRANT ALL ON SCHEMA public TO mubyeyicare_user;
\q
```



#### Backend environment variable

In `backend/.env`:

```env
DATABASE_URL=postgresql://mubyeyicare_user:your_dev_password@localhost:5432/mubyeyicare
JWT_SECRET=your_local_dev_secret
PORT=3000
```



#### Apply schema and seeds

```powershell
psql -U mubyeyicare_user -d mubyeyicare -f database/schema.sql
psql -U mubyeyicare_user -d mubyeyicare -f database/seed.sql
```

Or, if using Prisma:

```powershell
cd backend
npx prisma migrate dev
npx prisma db seed
```



#### Daily development workflow


| Task             | Command                                                    |
| ---------------- | ---------------------------------------------------------- |
| Start PostgreSQL | Runs as a Windows service (auto-starts after install)      |
| Connect via psql | `psql -U mubyeyicare_user -d mubyeyicare`                  |
| Browse tables    | pgAdmin 4 → Servers → PostgreSQL → Databases → mubyeyicare |
| Reset database   | Drop/recreate DB, then re-run `schema.sql` and `seed.sql`  |




#### Troubleshooting

- **Connection refused:** Ensure the `postgresql-x64-`* Windows service is running (Services app)
- **Authentication failed:** Check username/password in `DATABASE_URL`
- **Port in use:** Confirm nothing else uses `5432`; or change port in `postgresql.conf` and update `DATABASE_URL`

> **Note:** Production deployment still uses a hosted PostgreSQL service (Neon, Supabase, Railway). Local native Postgres is for development only.

---



## 5. Database Design (PostgreSQL)



### 5.1 ERD Relationships

```
users 1───* appointments
users 1───* symptoms
users 1───* anc_visits
health_tips (standalone, keyed by pregnancy_week)
emergency_contacts (standalone)
chatbot_questions (standalone KB)
```



### 5.2 Core Tables (From Requirements)



#### users


| Column                 | Type      | Notes                              |
| ---------------------- | --------- | ---------------------------------- |
| user_id                | SERIAL PK | Primary key                        |
| full_name              | VARCHAR   | Required                           |
| phone                  | VARCHAR   | Unique, login identifier           |
| email                  | VARCHAR   | Optional                           |
| password_hash          | VARCHAR   | bcrypt hashed                      |
| role                   | VARCHAR   | `mother`, `admin`, `health_worker` |
| district               | VARCHAR   | Rwanda district                    |
| expected_delivery_date | DATE      | For pregnancy tracking             |
| created_at             | TIMESTAMP | Default NOW()                      |




#### appointments


| Column           | Type       | Notes                                   |
| ---------------- | ---------- | --------------------------------------- |
| appointment_id   | SERIAL PK  |                                         |
| user_id          | FK → users |                                         |
| appointment_date | TIMESTAMP  |                                         |
| hospital_name    | VARCHAR    |                                         |
| status           | VARCHAR    | scheduled, completed, missed, cancelled |




#### health_tips


| Column         | Type      | Notes |
| -------------- | --------- | ----- |
| tip_id         | SERIAL PK |       |
| pregnancy_week | INTEGER   | 1–42  |
| title          | VARCHAR   |       |
| description    | TEXT      |       |




#### emergency_contacts


| Column        | Type      | Notes |
| ------------- | --------- | ----- |
| contact_id    | SERIAL PK |       |
| hospital_name | VARCHAR   |       |
| phone         | VARCHAR   |       |
| district      | VARCHAR   |       |




#### chatbot_questions


| Column      | Type      | Notes |
| ----------- | --------- | ----- |
| question_id | SERIAL PK |       |
| question    | TEXT      |       |
| answer      | TEXT      |       |




#### symptoms


| Column        | Type       | Notes                  |
| ------------- | ---------- | ---------------------- |
| symptom_id    | SERIAL PK  |                        |
| user_id       | FK → users |                        |
| symptom_name  | VARCHAR    |                        |
| severity      | VARCHAR    | mild, moderate, severe |
| reported_date | TIMESTAMP  |                        |




#### anc_visits


| Column       | Type       | Notes                     |
| ------------ | ---------- | ------------------------- |
| visit_id     | SERIAL PK  |                           |
| user_id      | FK → users |                           |
| visit_number | INTEGER    | 1–8 (Rwanda MOH standard) |
| visit_date   | DATE       |                           |
| notes        | TEXT       |                           |




### 5.3 Recommended Enhancements


| Table             | Extra Columns                              | Purpose                   |
| ----------------- | ------------------------------------------ | ------------------------- |
| users             | `language_pref`, `is_active`, `updated_at` | i18n + admin disable      |
| appointments      | `created_at`, `reminder_sent_at`, `notes`  | Auditing + reminders      |
| health_tips       | `category`, `language`, `created_by`       | EN/RW content, categories |
| chatbot_questions | `language`, `keywords`, `is_active`        | Better matching           |




#### chat_history (New Table — Recommended)


| Column     | Type       | Notes  |
| ---------- | ---------- | ------ |
| history_id | SERIAL PK  |        |
| user_id    | FK → users |        |
| question   | TEXT       |        |
| answer     | TEXT       |        |
| language   | VARCHAR    | en, rw |
| created_at | TIMESTAMP  |        |




### 5.4 Indexes

```sql
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_district ON users(district);
CREATE INDEX idx_appointments_user_date ON appointments(user_id, appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_health_tips_week ON health_tips(pregnancy_week);
CREATE INDEX idx_chatbot_lang ON chatbot_questions(language);
```



### 5.5 Constraints

```sql
-- Role constraint
ALTER TABLE users ADD CONSTRAINT chk_users_role
  CHECK (role IN ('mother', 'admin', 'health_worker'));

-- Appointment status
ALTER TABLE appointments ADD CONSTRAINT chk_appointment_status
  CHECK (status IN ('scheduled', 'completed', 'missed', 'cancelled'));

-- Symptom severity
ALTER TABLE symptoms ADD CONSTRAINT chk_symptom_severity
  CHECK (severity IN ('mild', 'moderate', 'severe'));

-- Unique phone
ALTER TABLE users ADD CONSTRAINT uq_users_phone UNIQUE (phone);

-- Unique ANC visit per user
ALTER TABLE anc_visits ADD CONSTRAINT uq_anc_visit
  UNIQUE (user_id, visit_number);
```



### 5.6 Seed Data

- 40 weeks of baby development snippets (EN + RW)
- Sample emergency contacts for Kigali, Gasabo, etc.
- 50+ FAQ chatbot entries
- 1 admin user + 2 health workers + 5 demo mothers



### Deliverables

- `database/schema.sql`
- `database/seed.sql`
- ERD diagram in `docs/erd.png`

---



## 6. API Design (REST)

**Base URL:** `/api/v1`

**Auth header:** `Authorization: Bearer <token>`

### Standard Response Envelope

```json
{
  "success": true,
  "message": "Appointments retrieved",
  "data": {},
  "meta": { "page": 1, "total": 20 }
}
```



### Endpoint Map


| Module           | Method            | Route                     | Role                 | Notes                             |
| ---------------- | ----------------- | ------------------------- | -------------------- | --------------------------------- |
| **Auth**         | POST              | `/auth/register`          | Public               | Mothers only                      |
|                  | POST              | `/auth/login`             | Public               | Returns JWT                       |
|                  | GET               | `/auth/me`                | Auth                 | Current user                      |
| **Users**        | GET               | `/users`                  | Admin/HW             | Paginated, filter by district     |
|                  | GET               | `/users/:id`              | Admin/HW or self     |                                   |
|                  | PATCH             | `/users/:id`              | Admin/HW or self     | Profile update                    |
|                  | DELETE            | `/users/:id`              | Admin                | Soft delete preferred             |
| **Appointments** | POST              | `/appointments`           | Admin/HW             | Schedule for mother               |
|                  | GET               | `/appointments`           | Auth                 | Mothers: own; Admin: all          |
|                  | GET               | `/appointments/upcoming`  | Auth                 | Next 7 days                       |
|                  | PATCH             | `/appointments/:id`       | Admin/HW             | Update status                     |
| **Health tips**  | GET               | `/health-tips`            | Auth                 | Query: `week`, `category`, `lang` |
|                  | POST/PATCH/DELETE | `/health-tips/:id`        | Admin/HW             | CRUD                              |
| **Emergency**    | GET               | `/emergency-contacts`     | Auth                 | Filter by district                |
|                  | POST/PATCH/DELETE | `/emergency-contacts/:id` | Admin/HW             |                                   |
| **ANC visits**   | GET/POST/PATCH    | `/anc-visits`             | Auth / Admin         | Track 8 visits                    |
| **Symptoms**     | POST              | `/symptoms`               | Mother               | Log symptom                       |
|                  | GET               | `/symptoms`               | Mother (own) / Admin | History                           |
| **Chat**         | POST              | `/chat/ask`               | Auth                 | Match KB + save history           |
|                  | GET               | `/chat/history`           | Auth                 | User history                      |
|                  | CRUD              | `/chat/knowledge`         | Admin/HW             | Manage FAQ                        |
| **Reports**      | GET               | `/reports/dashboard`      | Admin/HW             | Stats aggregate                   |




### Per-Module Implementation Pattern

For each API module, implement in this order:

1. **Schema** (`*.schema.ts`) — Zod request validation
2. **Service** — business logic, DB queries
3. **Controller** — HTTP status codes, call service
4. **Routes** — wire middleware + controller
5. **Tests** — unit (service) + integration (supertest)



### Security on Every Protected Route

- JWT verification middleware
- Role-based guard (`requireRole('admin', 'health_worker')`)
- Parameterized queries only (Prisma/Knex)

---



## 7. Mobile App — Screen-by-Screen Plan



### 7.1 Navigation Structure

```
Splash → (token?) MainTabs : AuthStack
AuthStack: Login, Register
MainTabs (Mother): Home | Tracker | Appointments | Learn | Profile
Learn stack: Health Tips | Nutrition | Emergency | Chat
Admin (role-gated): Admin Dashboard + management stacks
```



### 7.2 Screen Specifications


| #   | Screen                | Key UI                                      | API / Logic                                              |
| --- | --------------------- | ------------------------------------------- | -------------------------------------------------------- |
| 1   | **Splash**            | Logo, tagline, loading                      | Check AsyncStorage token → navigate                      |
| 2   | **Login**             | Phone/email, password                       | POST `/auth/login`                                       |
| 3   | **Register**          | Name, phone, email, district, EDD, password | POST `/auth/register`                                    |
| 4   | **Home Dashboard**    | Week card, next ANC, quick actions          | GET `/auth/me`, `/appointments/upcoming`                 |
| 5   | **Pregnancy Tracker** | Week slider, baby size, mom tips            | Compute week from EDD; GET `/health-tips?week=`          |
| 6   | **Appointments**      | List, status badges, history                | CRUD `/appointments`                                     |
| 7   | **Health Tips**       | Categories, warning signs                   | GET `/health-tips`                                       |
| 8   | **Nutrition**         | Weekly + daily tips, water tracker          | Tips filtered by category `nutrition`                    |
| 9   | **Emergency**         | Call buttons, district filter               | GET `/emergency-contacts` + `Linking.openURL('tel:...')` |
| 10  | **Chat**              | Message bubbles, EN/RW toggle               | POST `/chat/ask`                                         |
| 11  | **Profile**           | Edit info, language, logout                 | PATCH `/users/:id`                                       |
| 12  | **Admin Dashboard**   | Stats cards, charts                         | GET `/reports/dashboard`                                 |




### 7.3 UI/UX Guidelines (Rwanda Context)

- **Colors:** Primary teal/green (health), warm accent; WCAG AA contrast (4.5:1 text)
- **Typography:** Readable 16sp body; support longer Kinyarwanda strings
- **Touch targets:** Min 44×44 dp
- **Offline:** Cache last-fetched tips and emergency contacts
- **Language toggle:** Persistent in profile + i18n
- **Design principles:** Modern UI, responsive design, accessible colors, Material Design

---



## 8. Core Business Logic



### 8.1 Pregnancy Week Calculator

```
gestational_week = floor((280 - days_until_EDD) / 7)
clamp to [1, 42]
```

Store **EDD** on user profile; recompute week on each app open.

### 8.2 ANC Reminders

- Rwanda MOH recommends **8 ANC contacts**
- On appointment create: schedule local notification **24h and 2h before**
- Background job (node-cron on server) marks missed appointments if date passed



### 8.3 Chat Assistant (v1 — Rule-Based)

1. Normalize question (lowercase, trim)
2. Detect language (simple heuristic or user preference)
3. Match against `chatbot_questions.keywords` or `ILIKE` on question
4. Fallback: "Please contact your health worker" + emergency CTA
5. Save to `chat_history`

**Future work:** Integrate OpenAI/local LLM with KB context (document in dissertation).

---



## 9. Phased Implementation Schedule

**Timeline:** 12–14 weeks for a solo final-year student.

### Phase 0 — Setup (Week 1)

- [x] GitHub repo, README, `.env.example`
- [x] PostgreSQL installed locally (native install, no Docker)
- [x] Create `mubyeyicare` database and dev user (see [Local PostgreSQL Setup](#local-postgresql-setup-no-docker))
- [x] Backend scaffold + health check route
- [x] Mobile scaffold + navigation shell
- [x] CI: lint + test on push

**Demo:** App opens, API returns `{ status: "ok" }`

---



### Phase 1 — Auth & Users (Week 2)

- [x] DB: `users` table + migrations
- [x] Register, login, bcrypt, JWT middleware
- [x] Mobile: Splash, Login, Register, token storage
- [x] Profile screen (read-only first)

**Demo:** Register → login → see profile

---



### Phase 2 — Pregnancy Tracker & Health Tips (Weeks 3–4)

- [x] DB: `health_tips` + seed 40 weeks
- [x] APIs: list tips by week/category/language
- [x] Mobile: Home dashboard + Tracker + Health Tips
- [ ] i18n: EN/RW for static UI strings (done for Home, Tracker and Health Tips; other screens are English only)

**Demo:** EDD → correct week → weekly content in both languages

---



### Phase 3 — Appointments & ANC (Weeks 5–6)

- [x] DB: `appointments`, `anc_visits`
- [ ] Appointment CRUD + status updates (working; `missed` status still to add)
- [ ] Local push reminders (24h and 2h built; still to confirm on a real phone)
- [x] Mobile: Appointments list + detail

**Demo:** Health worker schedules visit → mother gets reminder

---



### Phase 4 — Nutrition, Emergency, Symptoms (Week 7)

- [x] Nutrition tips (category filter)
- [ ] Emergency contacts by district + tap-to-call
- [ ] Symptom logging

**Demo:** District-specific hospitals; log a symptom

---



### Phase 5 — Chat Assistant (Week 8)

- [ ] DB: `chatbot_questions`, `chat_history`
- [ ] Admin CRUD for knowledge base
- [ ] Chat UI + matching service

**Demo:** Ask FAQ in Kinyarwanda → get stored answer

---



### Phase 6 — Admin & Reporting (Weeks 9–10)

- [x] Role guards on all admin routes
- [ ] Admin dashboard: counts, charts (member and pregnancy charts done; appointments and attendance % still to add)
- [ ] User management screens

**Demo:** Admin sees stats and manages content

---



### Phase 7 — Testing, Security Hardening, Docs (Week 11)

- [ ] Input validation audit
- [ ] Rate limiting on auth routes
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Integration tests for critical paths

---



### Phase 8 — Deployment & Dissertation (Weeks 12–14)

- [ ] Deploy API (Render/Railway/Fly.io)
- [ ] Deploy DB (Neon/Supabase/Railway PostgreSQL)
- [ ] Mobile: EAS Build or APK for demo
- [ ] Write dissertation chapters
- [ ] User acceptance testing (5–10 test users)

---



## 10. Testing Strategy


| Level       | Tool                        | What to Test                                   |
| ----------- | --------------------------- | ---------------------------------------------- |
| Unit        | Jest                        | Pregnancy week calc, chat matching, validators |
| Integration | Supertest                   | Auth, appointments, tips APIs                  |
| E2E Mobile  | Detox or Maestro (optional) | Login → view tracker                           |
| Manual UAT  | Test script                 | 10 scenarios in EN and RW                      |




### Critical Test Cases

- Invalid JWT → 401
- Mother cannot access admin routes → 403
- SQL injection attempts blocked
- EDD edge cases (past date, null)
- Appointment reminder fires

---



## 11. Security Checklist

- [x] bcrypt cost factor 10–12
- [ ] JWT secret in env; short expiry (e.g. 7d access)
- [ ] Helmet, CORS whitelist, express-rate-limit
- [ ] Zod validation on all inputs
- [x] No passwords in logs
- [ ] HTTPS only in production
- [x] Role checks server-side (never trust client role alone)
- [x] SQL injection prevention via parameterized queries
- [ ] Environment variables for all secrets

---



## 12. Deployment Guide (Outline)



### Local Development

- Use **native PostgreSQL** on your machine (see [Local PostgreSQL Setup](#local-postgresql-setup-no-docker))
- No Docker required for development or testing



### Backend (Production)

1. Provision hosted PostgreSQL (Neon, Supabase, or Railway)
2. Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `PORT`
3. Run migrations + seeds
4. Deploy to Render, Railway, or Fly.io
5. Verify health check: `GET /api/v1/health`



### Mobile

1. Set `API_BASE_URL` in environment config
2. Build release APK via EAS Build or `./gradlew assembleRelease`
3. Distribute APK for demo; document Play Store steps as future work



### Documentation Deliverable

- `docs/DEPLOYMENT.md` with screenshots of each step

---



## 13. API Documentation Deliverable

Use **Swagger UI** at `/api/docs`:

- Tag per module (Auth, Users, Appointments, etc.)
- Request/response examples
- Auth scheme: Bearer JWT
- Export OpenAPI JSON for dissertation appendix

---



## 14. Dissertation Report Structure

```
Chapter 1: Introduction
  - Background (maternal health in Rwanda)
  - Problem statement
  - Objectives
  - Scope and limitations

Chapter 2: Literature Review
  - Mobile health (mHealth) in LMICs
  - Existing ANC apps
  - Kinyarwanda/localization in health tech

Chapter 3: Requirements Analysis
  - Stakeholders (mothers, health workers, MOH)
  - Functional & non-functional requirements
  - Use case diagrams

Chapter 4: System Design
  - Architecture diagram
  - ERD
  - API design
  - UI wireframes
  - Security design

Chapter 5: Implementation
  - Tech stack justification
  - Module-by-module implementation (with code snippets)
  - i18n approach
  - Notification strategy

Chapter 6: Testing & Evaluation
  - Test plan & results
  - Usability feedback (questionnaire)
  - Performance metrics (API response times)

Chapter 7: Conclusion & Future Work
  - Summary
  - SMS integration, offline mode, ML chatbot

References (IEEE format)

Appendices
  A: Full SQL schema
  B: API endpoint list
  C: User manual (screenshots)
  D: Ethics/data privacy note (consent, anonymized test data)
```

---



## 15. Module Build Order (Summary)

Build in this exact order to avoid rework:

1. **Database schema + seeds**
2. **Auth (backend + mobile)**
3. **User profile**
4. **Pregnancy tracker + health tips**
5. **Appointments + ANC visits + reminders**
6. **Nutrition + emergency contacts**
7. **Chat assistant + history**
8. **Admin dashboard + reports**
9. **Tests + docs + deployment**

---



## 16. Immediate Next Steps (Start Here)

1. **Initialize monorepo** and install PostgreSQL locally (no Docker)
2. **Write** `database/schema.sql` with all 7 tables + indexes
3. **Scaffold Express** with auth module only
4. **Scaffold React Native** with Splash → Login → empty Home
5. **Commit after each working demo** (small, reviewable commits)

---



## 17. Risk Register


| Risk                            | Mitigation                                           |
| ------------------------------- | ---------------------------------------------------- |
| Kinyarwanda translation quality | Partner with native speaker; document review process |
| No physical device for testing  | Use Android emulator + one real device               |
| Chatbot feels limited           | Seed 100+ FAQs; honest fallback to health worker     |
| Scope creep                     | Stick to MVP; log extras in "Future Work"            |
| Deployment costs                | Free tiers: Neon + Render                            |


---



## Deliverables Checklist


| #   | Deliverable                | Location                      |
| --- | -------------------------- | ----------------------------- |
| 1   | Complete PostgreSQL schema | `database/schema.sql`         |
| 2   | Backend folder structure   | `backend/`                    |
| 3   | Frontend folder structure  | `mobile/`                     |
| 4   | React Native code          | `mobile/src/`                 |
| 5   | Express.js backend code    | `backend/src/`                |
| 6   | SQL scripts                | `database/`                   |
| 7   | API documentation          | `docs/API.md` + Swagger       |
| 8   | Testing strategy           | Section 10 + `backend/tests/` |
| 9   | Deployment guide           | `docs/DEPLOYMENT.md`          |
| 10  | Project report structure   | Section 14                    |


---



## User Roles Reference



### Mother

- Register account
- Login
- View profile
- Track pregnancy progress
- Receive ANC appointment reminders
- Read health tips
- View nutrition recommendations
- Chat with the maternal health assistant
- View emergency contacts



### Admin / Health Worker

- Login
- Manage users
- Manage appointments
- Manage health tips
- Manage emergency contacts
- View reports and statistics
- Manage chatbot knowledge base

---

*Last updated: August 2026*