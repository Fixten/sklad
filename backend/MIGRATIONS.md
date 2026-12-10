# Migrations and seeds

This file is binding for schema changes, generated migrations, seeds, and migration tooling in
this package. `AGENTS.md` requires reading it before doing that work.

## Artifacts

- `drizzle/*.sql`, `drizzle/meta/*`, and `drizzle/meta/_journal.json` are **generated** by
  `pnpm migration:generate`. The journal is the source of truth for migration order.
- `drizzle/seeds/<tag>.sql` is append-only representative data for the schema at that migration.
  It is committed by a human; it is never generated from the schema.

## Hard rules

- Never hand-edit a committed migration, snapshot, or journal entry. Corrections are new migrations.
- Never edit an older seed file. When data must change, add a new file named after the new
  migration. A migration without a data change reuses the nearest earlier seed.
- Do not reimplement seed lookup in call sites. `src/db/migrationSeeds.ts` resolves seeds through
  journal order: `getLatestSeedSql()` for dev, `getPreviousSeedSql()` for validation.
- Seed SQL writes raw values, so Drizzle column modes apply unseen: `timestamp`-mode columns
  (`created_at`, `updated_at`, `deleted_at`, `started_at`, `ended_at`) are unix **seconds**, not
  milliseconds. Drizzle reads them back as `value × 1000`, so a `Date.now()`-style millisecond
  literal lands in year ~55840 and fails `dateZ` response validation at runtime. (The `0006` seed
  originally shipped milliseconds; corrected to seconds in place as the latest seed.)
- Do not move foreign-key handling into a migration file. `applyMigrations()` disables FK
  enforcement on the connection before drizzle's `BEGIN`, restores it afterwards, and fails on
  `PRAGMA foreign_key_check` violations. SQLite ignores `PRAGMA foreign_keys` inside a transaction.

## Validation

`pnpm migration:validate` runs the test in `src/db/migrate.test.ts`. It:

1. applies every migration except the newest to an empty in-memory database;
2. loads the newest seed before the migration under test;
3. applies the newest migration through the real `applyMigrations()`;
4. asserts row counts are unchanged, `foreign_key_check` is empty, and FK enforcement is restored;
5. derives foreign keys from the schema and requires at least one child row for each one.

Step 5 is what prevents gaming: deleting the child rows that trigger a table-rebuild failure fails
the test. `drizzle-kit check` only validates history and snapshots — it never runs SQL or connects
to a database.

## Workflow for a schema change

1. Change the Drizzle schema.
2. Run `pnpm migration:generate`.
3. If the data shape changed, add `drizzle/seeds/<new-tag>.sql`. Copy the nearest earlier seed and
   adjust it; leave older files untouched.
4. Run `pnpm migration:validate`.
5. Commit migration SQL, snapshot, journal entry, and any new seed together.

From the repo root, `pnpm seed:dev` applies migrations and then seeds a fresh worktree, and refuses
to seed a non-empty database. Production runs `migrateProd.js` in its Compose service, which takes a
backup before applying anything.
