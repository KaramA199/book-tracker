# Book Tracker v2.0

Build a public, portfolio-ready reading tracker that can run on free hosting. Preserve
v1 tracking features and the user's existing Library. Make reading personal PDF and
EPUB files feel like opening a book, with a customizable Reader and a consistent
design across phones and desktops. Include public account flows and an isolated demo.

## Before starting

- Read the [v2.0 requirements](docs/v2-requirements.md) for scope, acceptance criteria
  and open questions. Use the [glossary](GLOSSARY.md) in code, UI and documentation.
  Check the relevant decisions below. Older READMEs, comments and review suggestions
  may be stale. Verify current behavior against the code.
- Inspect the working tree and related implementations. Look for reusable project
  code, established libraries, official examples and comparable systems before
  building something new. Check that the approach fits our privacy and cost constraints.
- Handle routine implementation independently. Ask explicitly when required information
  is missing. Get approval before deciding unresolved product questions, changing
  architecture, adding dependencies or making major upgrades. Leave cross-device
  removal, visual and sound design, and hosting and email providers open until settled.
- Follow the [shared code style](docs/code-style.md) for both workspaces. Avoid
  unrelated formatting changes. Complete the dedicated lint cleanup before merging
  features. Both workspaces must pass lint with zero warnings.

## Protect data and privacy

- Preserve Library Entries, Shelves, ratings, notes, dates, Books and covers through
  upgrades. Use data-preserving migrations and verify the result on a copy. **Never
  reset, drop, truncate or otherwise destroy data without a verified backup and
  explicit user approval.** Stop if a migration tool proposes a reset.
- Keep tests isolated from the user's database and uploads. Leave running services
  and the local `book-tracker-mysql` container alone unless asked to manage them.
  Never print, log or commit secrets, including values from `server/.env`.
- [ADR 0001](docs/adr/0001-book-files-belong-to-library-entries.md) ties at most one
  Book File to a Library Entry (`UserBook`). Keep personal data off shared `Book`
  records. Scope every Library read and write to the authenticated account.
- [ADR 0002](docs/adr/0002-pdf-and-epub-without-converting-pdfs.md) preserves fixed
  PDF pages. Only EPUB supports reflow and typography changes. Account for changing
  pagination when saving EPUB locations.
- [ADR 0003](docs/adr/0003-book-files-stay-on-the-device.md) keeps Book Files in the
  browser, isolated by account and entry, even after logout. “Upload” means local
  selection. Never send files or their contents to a server, third party or telemetry.
  Ignore the old middleware comment suggesting PDF uploads. Sync Reading Position
  and Bookmarks through the account. Follow FR-15 and FR-19–20 for replacement and
  removal. Skip server file quotas, downloads and offline/service worker work.

## Write maintainable code

- Keep modules cohesive and loosely coupled. Separate HTTP handling, domain logic
  and database access. Put each module's Prisma queries in its own data-access file
  behind focused functions. Keep queries out of controllers and business logic.
  Apply this boundary as you touch code without rewriting unrelated modules.
- Use consistent names for files, functions, types and variables. Prefer precise
  domain terms and verbs that explain behavior. Reuse typed requests in
  `client/src/api/` and existing UI components.
- Favor straightforward steps. Split long method chains and compound conditions
  across lines. Name intermediate values and predicates, use early returns and
  distinguish logical operators from bitwise ones. Comment only where the reason,
  tradeoff or constraint would otherwise be unclear.
- Keep hand-written files at or below 400 lines. Split by responsibility before
  reaching the limit. Avoid arbitrary fragments and speculative abstractions.

## Priorities for v2.0

Apply these when planning relevant work. Keep each task focused.

- **Foundation.** Add API tests for authentication, cross-account isolation, adding
  and removing entries, and image uploads. Run them with type checks and lint in CI
  before schema changes or the Prisma upgrade. Test Prisma 7 compatibility with the
  CommonJS server first. Stay on MySQL and target Prisma 7.
- **Dependencies.** Recheck advisories for `body-parser`, `multer`, `proxy-addr`,
  `vite` and `react-router-dom`. Make targeted updates and inspect the lockfile.
  Avoid blanket `npm audit fix` runs. A previous dry run downgraded the Prisma CLI.
- **API integrity.** Validate inputs with per-route schemas and map invalid input to
  4xx responses. Resolve shared metadata from Open Library on the server. Never let
  client input overwrite shared Books. Clean up orphaned Custom Books and covers
  on removal and stray images after failed uploads. Set the finished date on every
  path to Finished (FR-18).
- **Public deployment.** Add rate limits, security headers, revocable sessions,
  production API routing and database backups. Address public access to `/uploads`
  and provide durable storage for avatars and covers. Retain random filenames, type
  allowlists and size limits. Cache Open Library calls and use an identifying app
  User-Agent. Ask before including personal details.
- **Reader.** Prototype page turns on a phone with a large file before committing
  to the effect. Aim for instant turns up to 50 MB without imposing a file cap.
  Check keyboard use, contrast, reduced motion and responsive layouts across the
  browsers in NFR-7. Keep demo sessions fresh and disable adding files in the demo.

## Run and verify

Use npm workspaces from the repository root. The React 19 client uses Vite,
Tailwind and shadcn. The Express 4 TypeScript API currently uses Prisma 6 and MySQL.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start both services if needed. Vite on 5173 proxies `/api` and `/uploads` to 4000 in development. |
| `npm run build:client` | Type-check and build the client |
| `npm run build:server` | Compile the server |
| `npm run lint --workspace=client` | Run Oxlint on the client |
| `npm run typecheck --workspace=server` | Type-check the server and its tests |
| `npm run test:db:up --workspace=server` | Start the disposable test database in Docker |
| `npm test` | Run the API tests against it |
| `npm run test:db:down --workspace=server` | Remove the test database |

CI runs type checks, builds, client lint and the API tests on every pull request.
Tests only accept a database whose name ends in `_test`. Set `TEST_DATABASE_URL` to
use a server other than the disposable one. Update this guide when the workflow changes.

## Deliver each task

1. Work on a dedicated branch. Preserve unrelated work, including untracked files.
2. Review the diff against the relevant requirements. Build affected workspaces,
   lint client changes, run relevant tests and manually exercise changed flows,
   including failure cases. For larger tasks, subagents may help with implementation,
   review or testing. Resolve findings and rerun affected checks.
3. Write one implementation note in `docs/tasks/<task-slug>.md` (maximum 200 lines).
   Include what changed, why, relevant requirement IDs, verification results and any
   remaining risks. State explicitly which checks were blocked or skipped and why.
4. Commit only task files, push the branch and open a PR. Use Conventional Commits
   for commits and PR titles, e.g. `fix(library): set the date when a book is finished`.
   Omit task numbers and sequence prefixes. Keep the PR description brief with
   the change, verification and a link to the note. Merge only when explicitly asked.
5. Do not credit AI tools for now: no `Co-Authored-By` trailers, "Generated with" lines or
   AI author or committer identities in commits or PRs.
