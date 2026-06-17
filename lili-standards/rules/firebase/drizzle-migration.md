# Drizzle — Migration

**Source standard §14.5.**
**Load when:** writing or reviewing Drizzle migration SQL files (under `drizzle/` or `migrations/`).

## Rules

### `DMIG001` — Column dropped without soft-delete step (medium)

**Triggers:** A migration file (under `drizzle/` or `migrations/`) that contains a `DROP COLUMN` statement on a table that is read by application code in the same PR.

**DO NOT flag:** `DROP COLUMN` on a table where no readers remain in the codebase. Soft-delete migrations clearly marked with a comment (`-- soft-delete step 1 of 2`).

**Fix:** Two-step drop: (1) Migration A renames the column to `deprecated_<name>` and removes app reads; deploy. (2) After ≥1 release cycle, Migration B drops the column. Avoids in-flight read failures.

### `DMIG002` — NOT NULL column added without default (medium)

**Triggers:** A migration file `ALTER TABLE X ADD COLUMN Y type NOT NULL` without `DEFAULT value`. Fails on existing rows.

**DO NOT flag:** `ADD COLUMN ... NOT NULL DEFAULT value`. `ADD COLUMN ... NULL` (then backfill, then ALTER to NOT NULL — explicit three-step pattern).

**Fix:** Either `ADD COLUMN ... NOT NULL DEFAULT value`, or do three steps: ADD COLUMN nullable, backfill, ALTER NOT NULL. Otherwise the migration fails on tables with existing rows.
