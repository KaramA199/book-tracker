# API tests and CI

Added API tests and a GitHub Actions workflow, so authentication, cross-account
isolation, adding and removing Library Entries and image uploads are checked before
schema changes and the Prisma upgrade. Covers the Foundation priority in
[AGENTS.md](../../AGENTS.md), FR-21 and the account scoping in
[ADR 0001](../adr/0001-book-files-belong-to-library-entries.md).

## Changes

- 51 tests in `server/tests/`, using Vitest and Supertest against a real MySQL.
  Both packages and `@types/supertest` are new development dependencies, approved by
  the owner.
- `server/docker-compose.test.yml` runs a disposable MySQL on port 3307 with its data
  in memory. The development database is never involved.
- New `UPLOADS_DIR` setting, defaulting to `server/uploads` as before. Tests point it
  at a temporary folder. This is the only change to server source.
- `.github/workflows/ci.yml` type-checks and builds both workspaces, lints the client
  and runs the tests on pull requests and pushes to `main`.

## Running the tests

```
npm run test:db:up --workspace=server
npm test
npm run test:db:down --workspace=server
```

The suite refuses any database whose name does not end in `_test`. It applies
migrations with `prisma migrate deploy` and never deletes rows: every test creates its
own accounts and books.

## Verification

Run locally on Windows with Node 26.15.1.

- All 51 tests pass, on a fresh database and again on a used one.
- With a decoy `server/.env`, the tests still used the test database and wrote nothing
  to the decoy or default uploads folders. A database named `book_tracker` was refused.
- Removing the owner check from the entry lookup failed four isolation tests. Removing
  it from the Library list failed them too.
- Server type check and both builds pass. Client lint shows the same eight warnings.

## Remaining risks and gaps

- Rejected uploads (wrong type or over 2 MB) still answer 500. The tests only require a
  failure with nothing stored, and should require a 4xx once that is fixed.
- Not covered, because the current behavior is a known defect: stray cover images after
  a Custom Book is rejected for its title, shared book titles overwritten by client
  input, orphaned Custom Books after removal, and the missing finished date (FR-18).
- Open Library search and trending are not tested, to keep CI off the network.
- Images are accepted on their declared type. Their contents are not checked.
- There are no client tests, and no server lint until the lint cleanup. CI does not fail on
  lint warnings yet.
