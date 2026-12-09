# Deploy Waypoint

Waypoint has two parts that must run as separate services:

1. **Web** — Next.js on port 3000.
2. **API** — Express on port 4000, with PostgreSQL.

The browser calls the web service. The web service forwards `/api/*` to the API service through `API_INTERNAL_URL`.

## Option A — Render (recommended)

Render can host both services and the database. The repository includes `render.yaml`.

1. Push this project to a GitHub repository. Render deploys from Git; it cannot read a zip file.
2. Sign in at [render.com](https://render.com) with GitHub.
3. Choose **New → Blueprint** and select the repository.
4. Render reads `render.yaml` and creates:
   - `waypoint-db` (PostgreSQL, free)
   - `waypoint-api` (Express)
   - `waypoint-web` (Next.js)
5. Wait for the first build. Then open `https://waypoint-web.onrender.com`.

Notes:

- Render reads `API_INTERNAL_URL` during the web build. Keep it in the blueprint's environment.
- Change the two hostnames in `render.yaml` if Render gives different service names.
- `SEED_DEMO=true` adds the 18 sample applications when the database is empty.
- Free Render services sleep after a period of no traffic. The first request is slow.
- Free database plans have limits. Check Render's current free-tier terms before you keep real data there.
- Migrations run on each API start (`prisma migrate deploy`).

## Option B — Vercel + a Node host + Neon

1. **Database:** create a PostgreSQL database on Neon or Supabase. Copy its connection string.
2. **API:** deploy `apps/api` to a Node host (Render, Railway, Fly.io).
   - Build: `npm ci --include=dev && npm run build -w @waypoint/api`
   - Start: `npm run db:deploy && npm run start:prod -w @waypoint/api`
   - Environment: `DATABASE_URL`, `CORS_ORIGIN=https://<your-web-url>`, `SEED_DEMO=true` (optional).
3. **Web:** import the repository into Vercel.
   - Root directory: `apps/web`
   - Install command: `npm install --prefix ../..`
   - Build command: `npm run build`
   - Environment: `API_INTERNAL_URL=https://<your-api-url>`.

## Required environment variables

| Variable | Where | Value |
| --- | --- | --- |
| `DATABASE_URL` | API | PostgreSQL connection string |
| `CORS_ORIGIN` | API | Public URL of the web app |
| `API_INTERNAL_URL` | Web | Public URL of the API |
| `SEED_DEMO` | API | `true` to fill an empty database with sample data |

Do not put secrets in the repository. Set them in the hosting dashboard.

## Check a deployment

1. `https://<api>/api/health` returns `{"success":true,...}`.
2. The web page shows 18 sample applications.
3. Add an application. It stays after a page reload.
4. Change a status and reload the page.

## After the demo

The app is a single-user demo. Add authentication before you use it with real data.
