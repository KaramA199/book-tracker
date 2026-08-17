# Book Tracker — Server

Express + TypeScript API, backed by MySQL via Prisma.

## Setup

1. Copy the env template and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   You need a running MySQL instance and its connection string in `DATABASE_URL`.

2. Install dependencies (from the repo root, so the workspace resolves correctly):
   ```bash
   npm install
   ```

3. Create the database tables:
   ```bash
   npm run prisma:migrate --workspace=server -- --name init
   ```

4. Start the dev server:
   ```bash
   npm run dev:server
   ```
   Confirm it's up with `GET http://localhost:4000/api/health`.

## Local file storage

Uploaded images (avatars, custom-book covers) are written to `uploads/<kind>/` on disk and
served statically at `/uploads/<kind>/<filename>`. This folder is gitignored — it's runtime
data, not source, and is created automatically on first boot if missing.

## API routes

| Group  | Routes |
|--------|--------|
| auth   | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout` |
| users  | `GET /api/users/me`, `PATCH /api/users/me`, `POST /api/users/me/avatar` |
| books  | `GET /api/books/search`, `GET /api/books`, `POST /api/books`, `POST /api/books/custom`, `GET /api/books/:id`, `PATCH /api/books/:id`, `DELETE /api/books/:id` |
| stats  | `GET /api/stats` |

All routes except `auth/signup`, `auth/login`, and `books/search` require a `Bearer` JWT in the
`Authorization` header.
