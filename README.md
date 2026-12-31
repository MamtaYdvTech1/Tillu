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

### 4. Development Seed Accounts (Development Only)
Password for all seeded development accounts: `TilluDemo!2026`
- **Super Admin:** `superadmin@tillu.co.uk`
- **Admin:** `admin@tillu.co.uk`
- **Event Organizer:** `organizer@tillu.co.uk`
- **Exhibitor:** `exhibitor@tillu.co.uk`
- **Attendee:** `attendee@tillu.co.uk`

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
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

---

## Production Deployment (Vercel + Managed PostgreSQL)

1. Provision a managed PostgreSQL database (Neon, Supabase, AWS RDS, or Railway).
2. Set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, and your integration credentials in environment variables.
3. Run `npx prisma migrate deploy` during CI/CD build.
4. For persistent Socket.IO WebSocket connections, deploy `server.mjs` (`npm run build && npm run start`) on a Node-capable host (Render, Fly.io, Railway, ECS) or pair Vercel frontend with a dedicated Socket.IO endpoint via `NEXT_PUBLIC_SOCKET_URL`.
