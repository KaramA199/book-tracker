# Book Tracker

A personal book tracking web app: search books via the Open Library API, add them to your
library with a shelf status (Want to Read / Reading / Finished), rate and take notes, and see
reading stats. v1.0 is tracking + UI only — no PDF reading (planned for v2).

## Stack

- **Client**: React + TypeScript + Tailwind CSS (Vite)
- **Server**: Node.js + Express + TypeScript
- **Database**: MySQL, accessed via Prisma ORM
- **Auth**: JWT (email/password)
- **Book data**: [Open Library API](https://openlibrary.org/developers/api)

## Project layout

```
client/     React frontend
server/     Express API + Prisma schema
```

See [`server/README.md`](server/README.md) for backend setup and environment variables.

## Status

v1.0 in progress: backend scaffolded (auth, users, books, stats). Frontend not started yet.
