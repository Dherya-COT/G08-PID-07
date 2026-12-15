# Campus Connect — React + Express + PostgreSQL

The original frontend-only prototype (CDN React, `sessionStorage`, fake login) rebuilt as a real full-stack app.

```
campus-connect/
├── client/   Vite + React 18 + React Router (your landing page + portal, as components)
├── server/   Node + Express REST API
│   ├── db/migrations/001_init.sql   PostgreSQL schema
│   ├── db/seed.sql                  classes, clubs, events, alerts
│   └── tests/api.test.js            integration tests against real Postgres
└── docker-compose.yml               local PostgreSQL
```

## Run it locally

Requires Node 18+ and PostgreSQL 13+.

```bash
# 1. Database (pick one)
docker compose up -d                       # easiest
#   ...or create it yourself:  createdb campus_connect

# 2. Install + configure
npm run setup
cp server/.env.example server/.env         # edit DATABASE_URL and JWT_SECRET

# 3. Create tables and load reference data
npm run db:migrate
npm run db:seed

# 4. Start API (:4000) and web app (:5173)
npm run dev
```
Open http://localhost:5173.

**Production (single origin):** `npm run build && NODE_ENV=production npm start` — Express serves the built React app and the API on one port. Set `JWT_SECRET` (32+ chars), `DATABASE_URL`, and `DATABASE_SSL=true` if your host needs TLS.

**Tests:** `createdb campus_connect_test`, then `DATABASE_URL=postgres://.../campus_connect_test npm test`. The suite recreates the schema, so it refuses to run unless the database name ends in `_test`.

## What changed

| Before | Now |
|---|---|
| `sessionStorage` per tab | PostgreSQL: data persists and is shared between users |
| Login accepted anything | bcrypt (cost 12) password hashes, JWT in an **httpOnly, SameSite=Lax** cookie, rate-limited auth |
| React from unpkg via `createElement` | Vite build, JSX components, React Router (no more per-page `.html` files) |
| Hard-coded events/clubs/rooms | Tables: users, class_sessions, enrollments, clubs, club_members, events, event_registrations, alerts, alert_acks, listings, listing_interests, notifications, newsletter_subscribers |
| Notifications were static | Created by real actions (welcome, event registered, someone interested in your listing) with an unread badge |
| Search ran in the browser | Server-side `ILIKE` search (wildcards escaped), debounced |

Added along the way: edit profile and change password, delete your own listings, member/registration counts, loading/error/retry states, and a newsletter endpoint that saves to the DB. Minimum password is now 8 characters.

## API (under `/api`; everything except auth, newsletter and health needs the session cookie)

| Endpoint | Purpose |
|---|---|
| `POST /auth/register`, `/auth/login`, `/auth/logout`; `GET /auth/me` | accounts |
| `GET /dashboard` | stats, next classes, recommended events |
| `GET /classes` | your timetable |
| `GET /clubs`; `POST/DELETE /clubs/:id/join` | clubs |
| `GET /events`; `POST/DELETE /events/:id/register` | events |
| `GET /alerts`; `POST /alerts/:id/ack` | campus alerts |
| `GET /listings?kind=room\|item&q=`; `POST /listings`; `DELETE /listings/:id`; `POST/DELETE /listings/:id/interest` | housing + marketplace |
| `GET /notifications`, `/notifications/unread-count`; `POST /notifications/read-all`, `/notifications/:id/read` | notifications |
| `PATCH /me`; `POST /me/password` | profile |
| `POST /newsletter`; `GET /health` | misc |

## Notes
- The landing page's CSS is scoped under `.cc-landing` at build time (see `client/vite.config.js`) so its global `header`/`body`/`:root` rules can't leak into the portal.
- No email delivery or admin UI yet. Alerts/events/clubs are managed by inserting rows or editing `db/seed.sql`; `users.role` is ready for an admin panel.
- Schema changes go in new files such as `db/migrations/002_*.sql`; `npm run db:migrate` applies only what's new.
