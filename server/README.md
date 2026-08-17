# Book Tracker — Server

Express + TypeScript API, backed by MySQL via Prisma.

## Setup

1. Get a MySQL instance running (see [Local MySQL via Docker](#local-mysql-via-docker) below if
   you don't have one), then copy the env template and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   Set `DATABASE_URL` to that instance's connection string.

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

## Local MySQL via Docker

The simplest free way to get MySQL running locally — no system install, fully disposable, data
persists in a named Docker volume across restarts.

```bash
docker run -d \
  --name book-tracker-mysql \
  -e MYSQL_ROOT_PASSWORD=<pick-a-root-password> \
  -e MYSQL_DATABASE=book_tracker \
  -e MYSQL_USER=book_tracker \
  -e MYSQL_PASSWORD=<pick-an-app-password> \
  -p 3306:3306 \
  -v book-tracker-mysql-data:/var/lib/mysql \
  --restart unless-stopped \
  mysql:8.4
```

Then set `DATABASE_URL="mysql://book_tracker:<pick-an-app-password>@localhost:3306/book_tracker"`
in `.env`.

Prisma Migrate needs a "shadow database" to detect drift, which means the app user needs
permission to create/drop databases — grant it once after the container is up:

```bash
docker exec book-tracker-mysql mysql -uroot -p<pick-a-root-password> \
  -e "GRANT ALL PRIVILEGES ON *.* TO 'book_tracker'@'%' WITH GRANT OPTION; FLUSH PRIVILEGES;"
```

Useful commands:
- `docker stop book-tracker-mysql` / `docker start book-tracker-mysql` — stop/resume (data persists)
- `docker exec -it book-tracker-mysql mysql -uroot -p<root-password> book_tracker` — open a shell
- `docker rm -f book-tracker-mysql && docker volume rm book-tracker-mysql-data` — full reset, wipes all data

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
