# MaslaSolve

**Live:** https://masla-solve.vercel.app

MaslaSolve is a civic issue reporting and operations dashboard for Lahore. Citizens can report problems such as potholes, garbage, traffic signal failures, streetlight outages, sewage overflow, and water leaks. City staff can review incoming reports, filter by operational priority, update issue status, and inspect AI-assisted triage output.

The application is built with Next.js App Router, Prisma, PostgreSQL, NextAuth credentials authentication, Leaflet maps, UploadThing image uploads, and Google Gemini for image analysis, voice intake, text rewriting, embeddings, triage, and dashboard insights.

## Core Functionality

### Citizen Reporting

- Browse city issues in map and list views.
- Search and filter issues by urgency or ownership.
- Submit a new report with photo upload or text-only details.
- Use browser geolocation and an adjustable map pin to attach coordinates.
- Let AI classify image reports by category and priority.
- Record voice reports in Urdu, Roman Urdu, English, or mixed language.
- Rewrite citizen descriptions into clearer civic language.
- Detect likely duplicate reports using embeddings, location, category, and recency.
- Submit reports anonymously.

### Issue Detail

- View issue title, category, priority, status, reporter, location, photo, timeline, and comments.
- Upvote issues; reports automatically escalate to urgent after crossing 50 upvotes.
- Add citizen or official comments.
- See nearby issues and similar open reports.
- Share reports through native browser sharing or WhatsApp.
- Show before and after photos for resolved issues.

### Operations Dashboard

- Review all reports in an admin-style inbox.
- Filter by area, category, status, and priority.
- Search by issue ID, title, area, or location.
- View live operational metrics for open, in-progress, resolved, and total issues.
- Update report status from the detail drawer.
- Inspect issue density on a Leaflet map.
- Run streaming AI triage that validates photos, checks duplicates, routes the report to a department, drafts a citizen reply, and drafts a dispatch order.

## Tech Stack

- Next.js 15 with App Router
- React 19
- TypeScript
- Prisma 6
- PostgreSQL
- NextAuth 5 beta with credentials login
- Tailwind CSS
- Leaflet and React Leaflet
- UploadThing
- Google Gemini API
- Zod
- bcryptjs

## Project Structure

```text
src/app/                  App Router pages and API routes
src/app/page.tsx          Citizen issue map and list
src/app/report/page.tsx   Issue reporting flow
src/app/dashboard/page.tsx Operations dashboard
src/app/issue/[id]/       Issue detail page
src/components/           Shared UI, maps, voice report, triage trace
src/lib/                  API client helpers, Gemini helpers, tokens, data
src/server/               Database and auth configuration
prisma/schema.prisma      Source Prisma schema
prisma/seed.ts            Demo users and sample issues
generated/prisma/         Generated Prisma client output
scripts/                  Maintenance and data backfill scripts
public/images/            Static issue images
```

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL
- Google Gemini API key
- UploadThing project credentials if photo uploads are used outside the local/demo setup

Docker or Podman can be used for the local PostgreSQL database through `start-database.sh`.

## Environment Variables

Create a local `.env` file from the example:

```powershell
Copy-Item .env.example .env
```

Required variables:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/maslahal"
AUTH_SECRET="replace-with-a-generated-secret"
GEMINI_API_KEY="replace-with-your-gemini-api-key"
```

Optional variables:

```env
AUTH_DISCORD_ID=""
AUTH_DISCORD_SECRET=""
```

UploadThing credentials may also be required for real uploads depending on the deployment environment. This app wires UploadThing through `src/app/api/uploadthing/core.ts`, but those variables are not currently validated in `src/env.js`.

Generate an auth secret with:

```bash
npx auth secret
```

## Local Development

Install dependencies:

```bash
npm install
```

Start PostgreSQL. On Linux/macOS or WSL:

```bash
./start-database.sh
```

Apply the Prisma schema:

```bash
npm run db:push
```

Seed demo users and reports:

```bash
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Demo Accounts

After running the seed script:

```text
Citizen: ayesha@example.com / password
```

There is no public admin login. For a local admin, set `SEED_ADMIN_PASSWORD` before seeding and sign in as `admin@maslasolve.pk`. The admin account can access `/dashboard` from the home page.

## Available Scripts

```text
npm run dev           Start the Next.js development server
npm run build         Build the app with standalone output enabled
npm run start         Start the production server after build
npm run preview       Build and start the production server
npm run typecheck     Run TypeScript without emitting files
npm run check         Run lint and TypeScript checks
npm run lint          Run Next lint
npm run lint:fix      Run Next lint with fixes
npm run format:check  Check formatting with Prettier
npm run format:write  Format supported files with Prettier
npm run db:push       Push Prisma schema to the database
npm run db:migrate    Deploy existing Prisma migrations
npm run db:studio     Open Prisma Studio
npm run db:seed       Seed demo users and issues
```

Note: `npm run db:generate` currently runs `prisma migrate dev`, despite the script name.

## Main Routes

```text
/                     Citizen map and issue list
/report               New issue reporting flow
/issue/[id]           Issue detail page
/dashboard            Operations dashboard
/auth/signin          Sign in
/auth/signup          Sign up
/coming-soon          Placeholder page
```

## API Routes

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

NextAuth is mounted at:

```text
/api/auth/[...nextauth]
```

UploadThing is mounted at:

```text
/api/uploadthing
```

## Database Model

The Prisma schema defines:

- `User`, `Account`, `Session`, and `VerificationToken` for authentication.
- `Issue` for civic reports, including category, status, priority, location, optional coordinates, photos, embedding vectors, upvotes, and visibility flags.
- `Comment` for citizen and official updates.
- `Vote` for one vote per user per issue.
- `TimelineItem` for report progress tracking.

Supported issue categories:

```text
POTHOLE, GARBAGE, TRAFFIC, STREETLIGHT, SEWAGE, WATER, OTHER
```

Supported statuses:

```text
REPORTED, IN_PROGRESS, RESOLVED, REJECTED
```

Supported priorities:

```text
URGENT, HIGH, MEDIUM, LOW
```

## AI Features

The Gemini integration is centralized in `src/lib/gemini.ts`.

- `gemini-2.5-flash` analyzes issue images.
- `gemini-2.5-flash` transcribes and structures voice complaints.
- `gemini-2.5-flash` rewrites issue descriptions.
- `gemini-embedding-001` generates embeddings for duplicate detection.
- AI triage uses Gemini to validate report photos, route reports by department, and draft operational text.

If `GEMINI_API_KEY` is missing or invalid, reporting still works only for non-AI paths. AI analysis, embeddings, insights, voice intake, and triage will fail or fall back where the code provides a fallback.

## Deployment Notes

The Next.js config uses standalone output and explicitly includes generated Prisma files for deployment packaging.

Important deployment requirements:

- Provide `DATABASE_URL`, `AUTH_SECRET`, and `GEMINI_API_KEY`.
- Run Prisma migration or schema deployment against the production database.
- Ensure the generated Prisma client output under `generated/prisma` is present during build.
- Configure UploadThing credentials if photo uploads are needed.
- Configure image host allowlists in `next.config.js` if adding new remote image domains.

## Maintenance Scripts

```text
scripts/backfill-embeddings.mjs    Backfill embeddings for existing reports
scripts/patch-issue-photos.mjs     Patch issue photo references
scripts/upload-images.mjs          Upload static/demo images
```

Review each script before running it against production data.
