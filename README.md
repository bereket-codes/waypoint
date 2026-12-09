# Waypoint

**Live demo:** https://waypoint-web-1l1h.onrender.com  
**API:** https://waypoint-api-t4o0.onrender.com (health check: `/api/health`)

> The demo runs on Render's free plan. After 15 minutes with no visitors, the first page load can take about a minute while the service wakes up.

**Your next opportunity, better organized.**

Waypoint is a full-stack job application workspace: track applications through every stage, schedule interviews, keep follow-ups from slipping, and see the whole search at a glance.

- **Frontend:** Next.js (App Router) · TypeScript · Tailwind CSS · Lucide · Recharts
- **Backend:** Express · TypeScript · Zod · REST
- **Database:** PostgreSQL · Prisma ORM

---

## The landing page

The root URL `/` is a public landing page. **Open demo** goes straight to the workspace at `/dashboard`. **Sign in** opens `/login`, which is a demo entry point: any email and password work, and no account is created.

## Project structure

```
waypoint/
├── apps/
│   ├── web/                     # Next.js frontend
│   │   ├── app/                 # App Router pages and layout
│   │   ├── components/          # UI, shell, dashboard, forms
│   │   ├── hooks/               # data fetching helpers
│   │   ├── lib/                 # API client, constants, utils, validation
│   │   └── types/               # shared frontend types
│   └── api/                     # Express backend
│       ├── prisma/
│       │   ├── schema.prisma    # Application / Interview / FollowUp models
│       │   ├── migrations/
│       │   └── seed.ts          # realistic demo data
│       └── src/
│           ├── routes/          # REST route definitions
│           ├── controllers/     # request parsing and responses
│           ├── services/        # Prisma queries and business rules
│           ├── middleware/      # error handling
│           ├── validators/      # Zod schemas
│           ├── lib/             # Prisma client, http helpers, sample data
│           ├── app.ts
│           └── server.ts
├── package.json                 # npm workspaces + scripts
└── README.md
```

Next.js serves the UI and proxies `/api/*` to the separate Express server, so the browser only talks to one origin. Express remains a standalone service — it is not replaced by Next.js API routes.

---

## Quick start

### 1. Requirements

- Node.js 20+
- PostgreSQL 14+

### 2. Install dependencies

From the repository root:

```bash
npm install
```

This installs both workspaces.

### 3. Configure the API

```bash
cp apps/api/.env.example apps/api/.env
```

Set `DATABASE_URL` to your PostgreSQL database, for example:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/waypoint?schema=public"
PORT=4000
CORS_ORIGIN="http://localhost:3000"
```

Create the database first if it does not exist:

```bash
createdb waypoint
```

### 4. Create the schema and demo data

```bash
npm run db:migrate     # prisma migrate dev — applies the migration
npm run db:seed        # 18 realistic applications + interviews + follow-ups
```

### 5. Run both applications

```bash
npm run dev
```

| Service | URL |
| --- | --- |
| Web (Next.js) | http://localhost:3000 |
| API (Express) | http://localhost:4000 |
| Health check | http://localhost:4000/api/health |

Run them separately if you prefer:

```bash
npm run dev:api
npm run dev:web
```

---

## Database

The Prisma schema (`apps/api/prisma/schema.prisma`) defines:

- **Application** — company, role, links, employment type, arrangement, salary, applied date, status, follow-up date, notes, timestamps, `isSample` flag.
- **Interview** — date, time of day, type (phone/video/in-person), meeting link, location, notes, completed.
- **FollowUp** — due date, notes, completed.

One application has many interviews and many follow-ups; both cascade on delete. Indexes cover status, application dates, company name, follow-up dates and relations. Every model has an optional `userId`-ready shape (Application includes the column) so authentication can be added without redesigning the schema.

Useful commands:

```bash
npm run db:migrate     # create/apply a migration
npm run db:push        # push the schema without a migration (prototyping)
npm run db:seed        # reset + insert the sample dataset
npm run db:reset       # drop, migrate and seed from scratch
npm run db:studio      # open Prisma Studio
```

### Reset the demo data

- **In the app:** Settings → Demo data → *Reset demo data* (`POST /api/demo/reset`) or *Clear all data* (`DELETE /api/demo/clear`).
- **From the terminal:** `npm run db:seed` or `npm run db:reset`.

Seeded applications are flagged `isSample: true`. They show a small **Sample** badge in tables and on the details page, and the sidebar reports how many records are samples versus your own.

---

## REST API

All responses use a consistent envelope:

```json
{ "success": true, "data": { } }
{ "success": false, "error": { "message": "…", "code": "VALIDATION_ERROR", "details": [] } }
```

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health |
| GET | `/api/applications` | List with `search`, `status`, `employmentType`, `sort` |
| GET | `/api/applications/:id` | Application with interviews and follow-ups |
| POST | `/api/applications` | Create |
| PUT | `/api/applications/:id` | Update |
| PATCH | `/api/applications/:id/status` | Change status |
| DELETE | `/api/applications/:id` | Delete (cascades) |
| GET | `/api/dashboard/stats` | Metric cards |
| GET | `/api/dashboard/activity` | Monthly applications + interviews |
| GET | `/api/dashboard/status-breakdown` | Pipeline distribution |
| GET | `/api/dashboard/recent-applications` | Latest applications |
| GET | `/api/interviews` | `scope=upcoming\|completed\|all` |
| POST/PUT/DELETE | `/api/interviews[/:id]` | Manage interviews |
| GET | `/api/follow-ups` | `scope=upcoming\|today\|overdue\|pending\|completed\|all` |
| POST/PUT/DELETE | `/api/follow-ups[/:id]` | Manage follow-ups |
| PATCH | `/api/follow-ups/:id/complete` | Mark done / reopen and re-sync the application |
| GET/POST/DELETE | `/api/demo/status`, `/api/demo/reset`, `/api/demo/clear` | Demo data |

Validation is handled by Zod at the controller boundary. Errors are centralised in `src/middleware/errorHandler.ts` with correct status codes (400 validation, 404 missing, 409 conflict, 503 database unavailable). Database access lives in services, never in routes.

### Behaviour notes

- Creating an application with a follow-up date also creates its first follow-up record.
- Completing, rescheduling or deleting a follow-up keeps `Application.followUpDate` pointed at the next pending follow-up.
- Scheduling an interview moves an application to **Interviewing** unless it is already at Offer/Rejected/Withdrawn.

---

## Features

- **Overview** — real database-backed metrics, six-month activity chart, status donut, recent applications, upcoming/overdue follow-ups.
- **Applications** — create, view, edit, delete, inline status changes, search by company or title, filter by status and employment type, sort by date or company, clear filters.
- **Application details** — full role workspace with inline note editing, interview schedule, follow-up checklist, and all metadata.
- **Interviews** — upcoming and completed lists, phone/video/in-person, meeting links, notes, completion toggle.
- **Follow-ups** — grouped by overdue, due today, upcoming and completed; complete, reschedule, add notes, jump to the application.
- **Settings** — demo profile and reminder preferences, plus reset/clear demo data and live service status.
- **Polish** — loading skeletons, empty states, toast feedback, confirmation dialogs, animated menus and modals, responsive sidebar and table-to-card layouts, keyboard-accessible controls.

---

## Environment variables

| Variable | App | Required | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | api | yes | PostgreSQL connection string |
| `PORT` | api | no (4000) | Express port |
| `CORS_ORIGIN` | api | no (`http://localhost:3000`) | Comma-separated allowed browser origins |
| `API_INTERNAL_URL` | web | no (`http://127.0.0.1:4000`) | Server-side proxy target for `/api` |
| `NEXT_PUBLIC_API_URL` | web | no | Not required; the app uses the same-origin `/api` proxy |

---

## Deployment

The repository includes `render.yaml` for a Render Blueprint (Next.js web, Express API and PostgreSQL). See [DEPLOY.md](DEPLOY.md) for the full steps and required environment variables.

## Notes

- This MVP runs as a single-user demo workspace. No authentication is implemented; the schema is ready for user accounts.
- Profile and reminder settings are stored in the browser (localStorage) for the demo.
- Type checking: `npm run typecheck` · Production build: `npm run build` (API compiles with `tsc`, web with `next build`).
