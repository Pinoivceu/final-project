# AgriManage

AgriManage is a production-oriented coffee plantation management platform for owners and field supervisors (mandor). It combines land maps, plant records, harvest production, treatment logs, and a task approval workflow in one role-based dashboard.

## Features

- Owner dashboard with production, growth, land, and productivity summaries
- Interactive land, plant-density, and global maps
- Plant, harvest, task, treatment-log, and user management
- Mandor workspace scoped to assigned land and tasks
- Task start, evidence submission, owner approval, and rejection
- Profile and password management
- Authenticated Vercel Blob image uploads

## Stack

Next.js 16, React 19, TypeScript, Zod, PostgreSQL, Prisma, Argon2, Tailwind CSS, TanStack Table, Leaflet, Turf.js, Recharts, and Sonner.

## Local setup

```bash
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run dev
```

Required environment variables:

```env
DATABASE_URL=postgresql://...
SESSION_SECRET=<at least 32 random characters>
BLOB_READ_WRITE_TOKEN=<Vercel Blob token>
```

Generate a session secret with `openssl rand -base64 48`.

## Demo data

The demo seed is destructive and refuses to run in production unless explicitly acknowledged.

```bash
DEMO_PASSWORD='choose-a-demo-password' npm run db:seed:demo
```

Demo usernames include `owner_budi`, `mandor_ahmad`, `mandor_siti`, and `mandor_dede`. Use the password supplied through `DEMO_PASSWORD`.

## Verification

```bash
npm run check
npm audit --omit=dev
```

`npm run check` runs lint, TypeScript, authorization/validation tests, and a production build.

## Security model

- Proxy routes provide optimistic redirects only.
- Server layouts verify the active database user.
- Every mutation verifies role and ownership.
- Profile IDs come from the session, never the request body.
- User selects never expose password hashes to client components.
- Uploads require authentication, have a 2 MB limit, validate image signatures, and use a fixed category allowlist.
- Login and upload throttling are enabled.

## Deployment

1. Provision PostgreSQL and Vercel Blob.
2. Configure encrypted environment variables.
3. Run `npm run db:migrate:deploy`.
4. Seed only a dedicated demo database.
5. Verify `/api/health` returns `{ "status": "ok" }`.

## Known limitations

- Multiple farms are not fully isolated tenants yet.
- Upload throttling is per server instance until a shared limiter is added.
- Treatment records are read-only in the current UI.
- Screenshots and a live demo URL still need to be added.
