# Tillu — Production-Grade Event Management SaaS Platform

Tillu is a full-stack hybrid, in-person, and virtual event management SaaS platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL, Auth.js, Socket.IO, Stripe, LiveKit, Resend/SMTP, and S3-compatible object storage.

---

## Architecture Overview

- **Frontend & SSR:** Next.js 16 App Router, React 19, TypeScript (strict mode), Tailwind CSS v4, Lucide icons, Framer Motion, React Hook Form + Zod.
- **Database:** PostgreSQL with Prisma ORM (`prisma/schema.prisma`) across 30+ normalized models, decimal financial columns, transactions, unique constraints, and audit logs.
- **Authentication & RBAC:** Auth.js v5 Credentials authentication with `bcryptjs` password hashing, OTP email verification, password reset flows, and 5 roles (`SUPER_ADMIN`, `ADMIN`, `EVENT_ORGANIZER`, `EXHIBITOR`, `ATTENDEE`).
- **Real-Time Layer:** Custom Node HTTP + Socket.IO server (`server.mjs`) powering live poll updates, session Q&A, private chat messages, and user notifications.
- **Integrations:**
  - **Stripe** (`src/lib/payments/stripe.ts`) — Checkout Sessions + verified webhook signature handling (`POST /api/billing/webhook`).
  - **LiveKit** (`src/lib/streaming/livekit.ts`) — Signed room JWTs for live webinars and 1-to-1 video meetings.
  - **Resend / SMTP** (`src/lib/email/index.ts`) — Registration confirmations, OTP verification, password reset, newsletter confirmation, and demo notifications.
  - **S3-Compatible Storage** (`src/lib/storage/s3.ts`) — Validated uploads for AWS S3, Cloudflare R2, or MinIO.

> **Honest Integration Behavior:** When external provider credentials (`STRIPE_SECRET_KEY`, `LIVEKIT_API_KEY`, `RESEND_API_KEY`/`SMTP_*`, `S3_*`) are absent, Tillu never fakes success—it explicitly reports the unconfigured status and provides configuration instructions.

---

## Getting Started

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 15+ (or run the included local PostgreSQL runner via `npm run db:local`)

### 2. Installation
```bash
npm install --legacy-peer-deps
cp .env.example .env
```
Update `DATABASE_URL` and `AUTH_SECRET` in `.env`.

#### Windows PowerShell (`npm.ps1 cannot be loaded`)
If Windows PowerShell blocks `npm.ps1` due to execution policy, use `npm.cmd` and `npx.cmd` directly (no system-wide policy change required):
```powershell
node --version
npm.cmd --version
npm.cmd install --legacy-peer-deps
npx.cmd prisma generate
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run build
npm.cmd run dev
```
*(Optional: to allow `npm` for your user profile only, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.)*

### 3. Database Setup & Migrations
If you do not have a system PostgreSQL service running locally, start the embedded local PostgreSQL server in a separate terminal:
```bash
npm run db:local
```
Then apply Prisma migrations and seed development data:
```bash
npx prisma migrate dev
npm run db:seed
```

### 4. Development Seed Accounts (Environment Only)
Set `SEED_DEFAULT_PASSWORD` (and optional `SEED_*_EMAIL` variables) in your local `.env` file before running `npm run db:seed`. Seed passwords are never hardcoded in source code or displayed in the login UI.

### 5. Running the Application
Start Next.js with the integrated Socket.IO real-time server:
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Integration Configuration Guide

| Service | Environment Variables | Notes |
| --- | --- | --- |
| **PostgreSQL** | `DATABASE_URL` | Required for all persistence |
| **Auth.js** | `AUTH_SECRET`, `AUTH_URL`, `AUTH_TRUST_HOST` | Generate secret via `openssl rand -base64 32` |
| **Stripe** | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | Configure webhook endpoint `/api/billing/webhook` |
| **LiveKit** | `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` | Required for live webinar & 1-to-1 video tokens |
| **Resend** | `RESEND_API_KEY`, `EMAIL_FROM` | Or use `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` |
| **S3 Storage** | `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT` | Supports AWS S3, Cloudflare R2, and MinIO |

---

## Testing & Quality Assurance

```bash
npm run db:generate
npm run typecheck
npm run lint
npm run test:unit
npm run build

# Requires running PostgreSQL (DATABASE_URL or TEST_DATABASE_URL)
npm run test:integration
npm run test:e2e
```

Available database & tooling scripts:
- `npm run db:generate` — Generate Prisma Client
- `npm run db:migrate` — Create/apply migrations in development (`prisma migrate dev`)
- `npm run db:deploy` — Apply version-controlled migrations in production (`prisma migrate deploy`)
- `npm run db:push` — Push schema prototype changes (development only; avoid in production)
- `npm run db:seed` — Seed development accounts & sample data (never run automatically in production)
- `npm run db:studio` — Open Prisma Studio
- `npm run admin:provision` — Provision a production `SUPER_ADMIN` via CLI environment variables
- `npm run test:watch` — Interactive Vitest watch mode
- `npm run test:e2e:ui` — Playwright interactive test runner
- `npm run test:e2e:report` — View Playwright HTML report

## Environment Validation

Server-side environment variables are validated by `src/lib/env.ts` (`validateServerEnv()` / `assertProductionEnv()`) without logging secret values. Copy `.env.example` to `.env` for local development and configure separate values per environment (Development, Preview, Production).

## CI/CD & GitHub Actions

`.github/workflows/ci.yml` runs on pushes to `main`/`feature/**` and pull requests to `main`. It deterministically installs dependencies (`npm ci --legacy-peer-deps`), runs `prisma generate`, `npm run typecheck`, `npm run lint`, `npm run test:unit`, and `npm run build`.

## Production Deployment (Vercel + Managed PostgreSQL)

1. Provision a managed PostgreSQL database (Neon, Supabase, AWS RDS, or Railway) with separate databases for Preview and Production.
2. In Vercel Project Settings, configure:
   - Framework Preset: `Next.js`
   - Install Command: `npm ci --legacy-peer-deps`
   - Build Command: `npm run build` (`prisma generate && next build`)
3. Set Environment Variables in Vercel (keep all secrets server-side; never prefix secrets with `NEXT_PUBLIC_`):
   - Required: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_APP_URL`
   - Optional integrations: Stripe (`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`), LiveKit, Resend/SMTP, S3-compatible storage, Google reCAPTCHA v3.
4. Apply version-controlled migrations safely outside preview builds:
   ```bash
   npx prisma migrate deploy
   ```
5. Provision the initial production `SUPER_ADMIN` once via CLI (never via hardcoded seed credentials):
   ```bash
   ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="StrongPassword123!" ADMIN_NAME="Platform Director" npm run admin:provision
   ```
6. Configure Stripe webhook endpoint to `https://<your-domain>/api/billing/webhook` and verify `GET /api/health` returns `{ "status": "ok", "database": true }`.
7. For persistent Socket.IO WebSocket connections, deploy `server.mjs` (`npm run build && npm run start`) on a Node-capable host (Render, Fly.io, Railway, ECS) or pair the Vercel frontend with a dedicated Socket.IO endpoint via `NEXT_PUBLIC_SOCKET_URL`.

## Database Backup & Restore

Use your managed PostgreSQL provider's automated point-in-time recovery (PITR) or scheduled logical backups:

```bash
# Backup (run against a read-only or maintenance window connection)
pg_dump "$DATABASE_URL" --format=custom --no-owner --no-acl -f tillu-backup-$(date +%Y%m%d).dump

# Restore to a clean target database
pg_restore --clean --if-exists --no-owner --no-acl -d "$TARGET_DATABASE_URL" tillu-backup-YYYYMMDD.dump
```
