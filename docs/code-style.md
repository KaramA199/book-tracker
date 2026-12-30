# Book Tracker code style

Apply these rules to new and changed hand-written TypeScript and TSX in both
workspaces. Keep unrelated cleanup separate. Preserve shadcn-generated formatting
when editing UI primitives. The lint requirement applies across both workspaces.

## Files and responsibilities

Keep the existing layer folders. Use the same domain name across server layers.

| Example under `server/src/` | Responsibility |
| --- | --- |
| `routes/books.routes.ts` | Register endpoints and middleware |
| `controllers/books.controller.ts` | Validate HTTP input and translate results into responses |
| `services/books.service.ts` | Apply domain rules and coordinate operations |
| `repositories/books.repository.ts` | Own the module's Prisma queries and persistence details |

Keep Prisma queries out of controllers and services. Give repository functions
specific names and typed parameters. For example, `findLibraryEntry(userId, entryId)`
must scope the query to the owner. Keep HTTP request objects out of repositories.

On the client, keep screens in `pages/`, reusable views in `components/` grouped
by domain, and typed HTTP calls in `api/` using the existing request wrapper.
Keep related behavior together. Split hand-written files by responsibility before
they exceed 400 lines.

## Names and imports

- Use [project vocabulary](../GLOSSARY.md). Prefer `LibraryEntry` in domain code
  and keep existing storage names such as `UserBook` at the persistence boundary.
- Use PascalCase for types, components and their files (`BookCard.tsx`).
  Use camelCase for functions, variables and ordinary modules (`tokenStore.ts`).
  Start hooks with `use` (`useReader.ts`). Use dotted server role suffixes as above.
- Name actions with verbs and predicates with words like `is`, `has` or `can`.
  Use UPPER_SNAKE_CASE for fixed module constants such as `PAGE_SIZE`.
- Use `@/` for **every client source import**, including siblings and source styles.
  For example, inside `components/books/BookCard.tsx`, write
  `import { ShelfBadge } from "@/components/books/ShelfBadge";`.
  Use relative paths for server source imports. Keep package names unchanged.
- Use `import type` for type-only imports. Preserve the order of side-effect imports.

## TypeScript

Keep strict checks enabled. Treat untrusted data as `unknown` until validated.
Avoid `any`, unchecked casts and non-null assertions that hide missing checks.
Use `interface` for object shapes and `type` for unions and computed types.

Annotate the return type of **every named function**, including local helpers,
methods, assigned arrows, hooks and components. Use `void` for no result,
`Promise<T>` for async functions and `JSX.Element | null` for components that
can render nothing. Anonymous callbacks can use contextual inference.

~~~tsx
import type { JSX } from "react";

interface BookTitleProps {
  title: string;
}

export function BookTitle({ title }: BookTitleProps): JSX.Element {
  return <h2>{title}</h2>;
}
~~~

## Formatting and readability

- Use two spaces, double quotes, semicolons and trailing commas in multiline
  lists where valid. Aim for 100 columns. Keep indivisible strings intact.
- Use braces for control flow. A short, single-line guard may omit them, as in
  `if (!entry) return;`.
- Break long chains into steps and name meaningful intermediate results.
  Split compound conditions into readable predicates. Use logical operators for
  boolean checks. Comment only when a reason or constraint needs explaining.

~~~ts
const normalizedTitles = titles.map((title) => title.trim());
const nonEmptyTitles = normalizedTitles.filter((title) => title.length > 0);
const sortedTitles = nonEmptyTitles.sort((left, right) => left.localeCompare(right));
~~~

## Enforcement and rollout

**Before merging any feature, lint the full client and server with zero errors
and zero warnings.** A successful exit with warnings fails this requirement.

- **Today** the workspace builds run TypeScript checks. Client Oxlint runs via
  `npm run lint --workspace=client` and checks React hooks and Fast Refresh exports,
  among other rules. The server has no lint script yet.
- **Dedicated cleanup** comes before feature merges. Obtain tooling approval,
  add server lint coverage, resolve existing warnings and configure CI to fail on
  warnings in either workspace. Keep this work separate from feature diffs.
- **Automation candidates** include formatter checks for whitespace, quotes,
  semicolons, trailing commas and wrapping. Lint rules can check explicit return
  types, type-only imports, restricted relative imports and naming patterns.
  These additional checks need configuration before agents can rely on them.
- **Review** module boundaries, ownership checks, domain names, readable steps
  and useful comments manually. Review any conventions the tools do not yet check.
