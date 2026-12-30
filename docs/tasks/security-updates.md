# Targeted security updates

Updated the five packages named in [AGENTS.md](../../AGENTS.md) to releases that clear
their advisories, ahead of the public deployment (NFR-2). No new direct dependencies,
major upgrades or source changes, and no `npm audit fix`.

## Changes

| Package | Before | After | Worst advisory |
| --- | --- | --- | --- |
| `vite` | 8.2.1 | 8.4.6 | Critical: remote code execution on an exposed dev server |
| `proxy-addr` | 2.0.7 | 2.0.8 | Critical: IP spoofing through a trusted subnet |
| `body-parser` | 1.20.6, 2.3.0 | 1.20.9, 2.4.0 | High: denial of service |
| `multer` | 2.2.0 | 2.5.0 | High: denial of service |
| `react-router-dom` | 7.18.2 | 7.18.8 | High, through `react-router` |

The minimum versions of `vite`, `multer` and `react-router-dom` are raised in the
workspace `package.json` files. The other two are transitive and change only in the
lockfile. Prisma stays at 6.19.3.

Lockfile side effects, all pulled in by these updates:

- Vite moves Rolldown from 1.2.4 to 1.6.0 and PostCSS from 8.5.26 to 8.5.35, and adds
  the optional Windows package `napi-windows-process-start-time`.
- `multer` drops `concat-stream` and its dependencies.
- `qs`, `source-map-js`, `nanoid`, `picomatch` and `set-cookie-parser` get minor or
  patch updates.

`multer` 2.3.0 to 2.5.0 also changes some behavior: a file of exactly 2 MB is now
accepted, and the unexpected-field error message is different. Users do not see that
message, because the API answers with a generic error.

## Verification

Run in a separate worktree after `npm ci`, on Windows with Node 26.15.1.

- Server and client builds pass. Client lint reports the same eight warnings as before.
- `npm audit` lists none of the five packages. Findings fell from 30 to 23.
- 36 API checks passed against an empty, temporary MySQL 8.4 container: sign-up and
  login, cross-account reads, updates and removal, adding and removing entries, both
  image uploads with wrong type, size and field, gzip request bodies, Open Library
  search and stats.
- Manually checked in the dev server: sign-up, login with a wrong and a correct
  password, logout, the protected-route redirect, Browse, adding a searched and a
  Custom Book with a cover, shelf filters, editing an entry, Stats, avatar, theme,
  font and removal. The production build was checked for login and navigation.
- The local database and `server/uploads` were not used.

## Remaining risks

- 23 advisories remain in other packages. The three critical ones are in development
  tooling: `concurrently` with `shell-quote`, and `cross-spawn` under `shadcn`.
- The server's runtime tree still reports `qs` (moderate, through `express`), `semver`
  (moderate) and the Prisma CLI chain with `effect` (high). These need their own task.
- Invalid JSON, oversized bodies and rejected uploads return 500 instead of a 4xx.
  The error handler was not changed here. Input validation is planned separately.
- Not checked on Safari, Firefox, phones or Linux. There are no automated tests or CI yet.
- After pulling, run `npm install` and restart `npm run dev`.
