<div align="center">

# MaslaSolve

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/MaslaSolve?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/MaslaSolve/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/AliAbdullahpgr/MaslaSolve?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/MaslaSolve/network/members)
[![Live demo](https://img.shields.io/badge/Live_demo-masla--solve.vercel.app-0B1A24?style=flat-square)](https://masla-solve.vercel.app)

<br/>

**Civic issue reporting and operations for Lahore**

Citizens report potholes, garbage, traffic, streetlights, sewage, and water problems. City staff review the inbox, update status, and inspect Gemini-assisted triage.

<br/>

[Live demo](https://masla-solve.vercel.app) &nbsp;•&nbsp; [Overview](#overview) &nbsp;•&nbsp; [Screenshots](#screenshots) &nbsp;•&nbsp; [Features](#features) &nbsp;•&nbsp; [Requirements](#requirements) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Repository Layout](#repository-layout)

</div>

---

## Overview

MaslaSolve is a civic reporting app for Lahore. Residents browse a live map and list of neighborhood issues, submit a photo or text report, attach a map pin, and follow the status of each complaint. Operations staff use a separate dashboard to filter the inbox, inspect density on a Leaflet map, and move reports through reported, in progress, resolved, and rejected.

The stack is Next.js App Router, React, TypeScript, Prisma, PostgreSQL, NextAuth credentials login, Tailwind CSS, Leaflet, UploadThing, and Google Gemini. Gemini handles image analysis, Urdu / Roman Urdu / English voice intake, description rewriting, duplicate detection with embeddings, dashboard insights, and streaming triage.

Today the product covers two surfaces:

- the **citizen app**: map and feed, reporting, issue detail, comments, upvotes, and sharing
- the **operations dashboard**: inbox metrics, filters, heatmap, analytics, and AI triage

The live deployment is at [https://masla-solve.vercel.app](https://masla-solve.vercel.app).

## Screenshots

Captured from a local run with seeded Lahore demo issues, a signed-in citizen account, and a local admin session.

<div align="center">

| Citizen map | Citizen feed |
| ----------- | ------------ |
| ![Citizen map of Lahore issues](docs/screenshots/01-map.png) | ![Citizen issue feed](docs/screenshots/02-feed.png) |
| **Reporting flow** | **Issue detail** |
| ![Text reporting flow with map pin](docs/screenshots/04-report.png) | ![Issue detail with photo, votes, and tracker](docs/screenshots/03-issue.png) |
| **Operations dashboard** | **Dashboard issue drawer** |
| ![Operations inbox, metrics, and heatmap](docs/screenshots/05-dashboard.png) | ![Dashboard drawer for a selected issue](docs/screenshots/06-dashboard-detail.png) |

</div>

## Features

### Citizen reporting

- Browse issues on a Leaflet map or ranked list
- Search by title, area, location, or issue ID
- Filter the feed by all, urgent, or the signed-in user's reports
- Submit a photo report or skip the photo and file a text report
- Record a voice report in Urdu, Roman Urdu, English, or mixed language
- Attach coordinates with browser geolocation and an adjustable map pin
- Let Gemini classify photo reports by category and priority
- Rewrite citizen descriptions into clearer civic language
- Detect likely duplicate reports from embeddings, location, category, and recency
- Submit reports anonymously

### Issue detail

- View title, category, priority, status, reporter, location, photo, timeline, and comments
- Upvote issues; a report escalates to urgent after crossing 50 upvotes
- Add citizen comments
- See nearby open issues and similar reports
- Share through the browser share sheet or WhatsApp
- Show before and after photos for resolved issues

### Operations dashboard

- Review every report in an inbox with live open, in-progress, resolved, and total counts
- Filter by area, category, status, and priority
- Search by issue ID, title, area, or location
- Update report status from the detail drawer
- Inspect issue density on a Leaflet heatmap
- Run streaming Gemini triage that validates photos, checks duplicates, routes the report to a department, and drafts a citizen reply plus a dispatch order
- Map view, analytics, and crews tabs are present in the sidebar and currently show a coming-soon state

### Platform

- Credentials sign-up and sign-in with NextAuth
- Role-aware routing: admins land on `/dashboard`, citizens land on `/`
- Prisma schema for users, issues, comments, votes, and timeline items
- Seed script for demo users and Lahore sample issues
- Standalone Next.js output for deployment packaging

## Requirements

| Requirement | Details |
| ----------- | ------- |
| **Runtime** | Node.js 20 or newer, npm |
| **Database** | PostgreSQL reachable at `DATABASE_URL` |
| **Local database helper** | Docker or Podman, used by `start-database.sh` |
| **AI** | Google Gemini API key for analysis, voice, rewrite, embeddings, insights, and triage |
| **Uploads** | UploadThing token for photo uploads |
| **Auth** | `AUTH_SECRET` for NextAuth sessions |

### Environment variables

Copy `.env.example` to `.env` and fill in real values. Do not commit `.env`.

| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. The example uses `postgresql://postgres:password@localhost:5432/maslahal`. |
| `AUTH_SECRET` | Yes in production | NextAuth secret. Generate one with `npx auth secret`. |
| `GEMINI_API_KEY` | Yes | Google Gemini key used by image analysis, voice intake, rewriting, embeddings, insights, and triage. |
| `UPLOADTHING_TOKEN` | For photo uploads | UploadThing token used by `/api/uploadthing` and `scripts/upload-images.mjs`. |
| `SEED_ADMIN_PASSWORD` | For local admin sign-in | Set before `npm run db:seed` so `admin@maslasolve.pk` can sign in. Without it the admin user is created with no password. |

`src/env.js` validates `DATABASE_URL`, `GEMINI_API_KEY`, `AUTH_SECRET`, and optional `UPLOADTHING_TOKEN`. The production build script sets `SKIP_ENV_VALIDATION=1`.

## Quick Start

Clone the repository and install dependencies:

```bash
git clone https://github.com/AliAbdullahpgr/MaslaSolve.git
cd MaslaSolve
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Set `AUTH_SECRET`, `DATABASE_URL`, and `GEMINI_API_KEY` in `.env`. Add `UPLOADTHING_TOKEN` if you want photo uploads. To sign in as the seeded admin, also set `SEED_ADMIN_PASSWORD`.

Start PostgreSQL. With Docker or Podman:

```bash
./start-database.sh
```

If you already have PostgreSQL running, create the `maslahal` database and point `DATABASE_URL` at it.

Apply the Prisma schema and seed demo data:

```bash
npm run db:push
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

After `npm run db:seed`:

| Role | Email | Password |
| ---- | ----- | -------- |
| Citizen | `ayesha@example.com` | `password` |
| Citizen | `hassan@example.com` | `password` |
| Citizen | `bilal@example.com` | `password` |
| Admin | `admin@maslasolve.pk` | the value of `SEED_ADMIN_PASSWORD` |

The sign-in page can fill the citizen demo account. There is no public admin login. Admins are sent to `/dashboard` after sign-in.

### Available scripts

```text
npm run dev           Start the Next.js development server with Turbopack
npm run build         Build the app with standalone output
npm run start         Start the production server after build
npm run preview       Build and start the production server
npm run typecheck     Run TypeScript without emitting files
npm run check         Run lint and TypeScript checks
npm run lint          Run Next lint
npm run lint:fix      Run Next lint with fixes
npm run format:check  Check formatting with Prettier
npm run format:write  Format supported files with Prettier
npm run db:generate   Generate the Prisma client into generated/prisma
npm run db:push       Push the Prisma schema to the database
npm run db:migrate    Deploy existing Prisma migrations
npm run db:studio     Open Prisma Studio
npm run db:seed       Seed demo users and issues
```

`postinstall` also runs `prisma generate`.

## Repository Layout

```text
MaslaSolve/
├── docs/
│   ├── screenshots/                         Local UI screenshots used by this README
│   └── mongodb-database-layer-design.md     Optional MongoDB mapping notes
├── generated/prisma/                        Generated Prisma client
├── prisma/
│   ├── schema.prisma                        Source Prisma schema
│   └── seed.ts                              Demo users and sample issues
├── public/
│   └── images/                              Local demo issue photos
├── scripts/
│   ├── backfill-embeddings.mjs              Backfill Gemini embeddings
│   ├── patch-issue-photos.mjs               Patch stored issue photo URLs
│   └── upload-images.mjs                    Upload local demo images to UploadThing
├── src/
│   ├── app/
│   │   ├── api/                             Issue, auth, Gemini, and upload routes
│   │   ├── auth/signin/                     Sign in
│   │   ├── auth/signup/                     Sign up
│   │   ├── dashboard/                       Operations dashboard
│   │   ├── issue/[id]/                      Issue detail
│   │   ├── report/                          New issue reporting flow
│   │   ├── layout.tsx                       Root layout and fonts
│   │   └── page.tsx                         Citizen map and list
│   ├── components/                          Maps, voice report, triage trace, shared UI
│   ├── lib/                                 API helpers, Gemini, tokens, UploadThing
│   ├── server/                              Database client and NextAuth config
│   ├── styles/globals.css                   Global styles
│   └── env.js                               Environment variable schema
├── .env.example                             Documented environment variables
├── next.config.js                           Next.js config and image hosts
├── package.json                             Scripts and dependencies
├── patch.cjs                                Build-time fs permission patch
└── start-database.sh                        Local PostgreSQL container helper
```

## Core Components

- `src/app/page.tsx` — citizen map and list, search, filters, and report entry point
- `src/app/report/page.tsx` — photo or text reporting, voice intake, map pin, and submit
- `src/app/issue/[id]/page.tsx` — issue detail, timeline, comments, votes, nearby and similar reports
- `src/app/dashboard/page.tsx` — operations inbox, metrics, filters, heatmap, and triage drawer
- `src/components/leaflet-map.tsx` — Leaflet map, markers, clustering, and pin placement
- `src/components/voice-report.tsx` — microphone capture for spoken complaints
- `src/components/triage-trace.tsx` — streaming triage event display
- `src/lib/gemini.ts` — Gemini image analysis, embeddings, transcription, and rewriting
- `src/lib/api.ts` — client hooks and helpers for issues, votes, and comments
- `src/server/auth/config.ts` — NextAuth credentials provider and JWT session callbacks
- `prisma/schema.prisma` — users, issues, comments, votes, and timeline models
- `prisma/seed.ts` — demo users and Lahore sample issues

### Main routes

```text
/                     Citizen map and issue list
/report               New issue reporting flow
/issue/[id]           Issue detail page
/dashboard            Operations dashboard
/auth/signin          Sign in
/auth/signup          Sign up
```

### API routes

```text
GET    /api/issues                    List issues with optional filters
POST   /api/issues                    Create an issue and initial timeline
GET    /api/issues/[id]               Fetch one issue
PATCH  /api/issues/[id]               Update mutable issue fields
DELETE /api/issues/[id]               Delete an issue
GET    /api/issues/[id]/comments      List issue comments
POST   /api/issues/[id]/comments      Create an issue comment
POST   /api/issues/[id]/vote          Toggle a user's vote
GET    /api/issues/nearby             Count open issues near coordinates
GET    /api/issues/similar            Find likely duplicate reports
POST   /api/analyze                   Analyze an uploaded issue image
POST   /api/rewrite                   Rewrite a citizen description
POST   /api/voice                     Transcribe and structure a voice report
GET    /api/insights                  Generate dashboard insight data
POST   /api/triage/[id]               Stream AI triage events over SSE
POST   /api/auth/signup               Create a credentials-auth user
```

NextAuth is mounted at `/api/auth/[...nextauth]`. UploadThing is mounted at `/api/uploadthing`.

### Data model

The Prisma schema defines:

- `User`, `Account`, `Session`, and `VerificationToken` for authentication
- `Issue` for civic reports, including category, status, priority, location, optional coordinates, photos, embedding vectors, upvotes, and visibility flags
- `Comment` for citizen and official updates
- `Vote` for one vote per user per issue
- `TimelineItem` for report progress tracking

Supported categories: `POTHOLE`, `GARBAGE`, `TRAFFIC`, `STREETLIGHT`, `SEWAGE`, `WATER`, `OTHER`

Supported statuses: `REPORTED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`

Supported priorities: `URGENT`, `HIGH`, `MEDIUM`, `LOW`

### Gemini usage

Gemini helpers live in `src/lib/gemini.ts`.

- `gemini-2.5-flash` analyzes issue images
- `gemini-2.5-flash` transcribes and structures voice complaints
- `gemini-2.5-flash` rewrites issue descriptions
- `gemini-embedding-001` generates embeddings for duplicate detection
- Triage uses Gemini to validate report photos, route reports by department, and draft operational text

If `GEMINI_API_KEY` is missing or invalid, non-AI reporting still works. Analysis, embeddings, insights, voice intake, and triage fail or fall back where the code provides a fallback.

### Maintenance scripts

```text
scripts/backfill-embeddings.mjs    Backfill embeddings for existing reports
scripts/patch-issue-photos.mjs     Patch issue photo references
scripts/upload-images.mjs          Upload local demo images to UploadThing
```

Review each script before running it against production data.

## Deployment Notes

The Next.js config uses standalone output and includes generated Prisma files for deployment packaging.

- Provide `DATABASE_URL`, `AUTH_SECRET`, and `GEMINI_API_KEY`
- Run Prisma schema deployment against the production database
- Keep the generated Prisma client under `generated/prisma` available during build
- Configure `UPLOADTHING_TOKEN` if photo uploads are needed
- Add new remote image hosts to `next.config.js` if you introduce them

The current image allowlist includes `images.unsplash.com` and `utfs.io`.

## Contributing

Contributions are welcome.

You can help by:

- reporting bugs with screenshots and reproduction steps
- proposing reporting, dashboard, or data-model improvements
- improving local setup, seed data, or documentation
- sending pull requests for focused changes

If you are making a larger change, open an issue first so the direction stays aligned with the project.

## License

This repository does not currently include a license file.

---

<div align="center">

**MaslaSolve** · civic reporting for Lahore

Live demo: [https://masla-solve.vercel.app](https://masla-solve.vercel.app)

</div>
