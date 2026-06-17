# Drizzle — Quality

**Source standard §14.**
**Load when:** writing or reviewing Drizzle writes, transactions, dotenv loading, migration deploys.

## Rules

### `DQAL001` — DB write without try/catch (medium)

**Triggers:** An `await db.insert(...)` / `await db.update(...)` / `await db.delete(...)` outside a try/catch and outside `db.transaction(...)`.

**DO NOT flag:** Writes inside try/catch. Writes inside `db.transaction(async (tx) => { ... })` (which auto-rolls back on throw).

**Fix:** Wrap writes in try/catch to handle constraint violations + connection errors: `try { await db.insert(X).values(...) } catch (e) { if (isUniqueViolation(e)) throw new TRPCError({ code: 'CONFLICT' }) ... }`.

### `DQAL002` — transaction() without try/catch (medium)

**Triggers:** An `await db.transaction(async (tx) => { ... })` call outside a try/catch.

**DO NOT flag:** Calls inside try/catch.

**Fix:** Wrap in try/catch: `try { await db.transaction(async (tx) => { ... }) } catch (e) { logger.error('tx failed', { e }) ... }`. Drizzle auto-rolls back on throw but you still need to surface a meaningful error.

### `DQAL003` — dotenv loaded in module (not entry point) (low)

**Triggers:** `require('dotenv').config()` or `import 'dotenv/config'` in a file that is NOT the application entry point (not `index.ts`, `index.js`, `main.ts`, `server.ts`).

**DO NOT flag:** dotenv in entry points. dotenv in test setup files.

**Fix:** Load dotenv only once at the entry point (`index.ts`). Per-module dotenv loads are redundant and silent.

### `DQAL004` — drizzle-kit push in production (critical)

**Triggers:** A `package.json` script or CI workflow that runs `drizzle-kit push` in a production deploy step. Detection: a script name like `deploy`, `migrate`, `prod-migrate` containing `drizzle-kit push`.

**DO NOT flag:** `drizzle-kit push` in local-dev-only scripts (`dev:db:push`). `drizzle-kit generate` (the migrations-generator command — safe).

**Fix:** Use `drizzle-kit generate` + `drizzle-kit migrate` (or `drizzle migrator` runtime). `push` mutates the live schema without a migration record — data-loss risk.
