# Drizzle — Connection management

**Source standard §14.2.**
**Load when:** writing or reviewing `drizzle()` / `pg.Pool` initialization.

## Rules

### `DCON001` — drizzle()/Pool inside request handler (high)

**Triggers:** A `drizzle(...)` call, `new Pool(...)`, or `postgres(...)` call inside a function that is clearly a request handler (an `async ({ input, ctx }) => { ... }` tRPC body, an Express/Next.js route, a Cloud Functions handler).

**DO NOT flag:** Module-level / file-scope `drizzle()` and `Pool` initializations.

**Fix:** Move `drizzle()` and `Pool` to module scope (singleton pattern): `export const db = drizzle(pool)`. Per-request connections exhaust the pool and add 50-200ms of connection setup per call.

### `DCON002` — pg.Pool without SSL (medium)

**Triggers:** `new Pool({ ... })` (or `postgres({ ... })`) configuration that does NOT include `ssl: { ... }` or `ssl: true`. Applies only in production-facing code paths.

**DO NOT flag:** Configs with `ssl: 'require'` / `ssl: true` / `ssl: { rejectUnauthorized: ... }`. Local-dev configs explicitly under `if (process.env.NODE_ENV === 'development')`.

**Fix:** Add SSL config: `ssl: { rejectUnauthorized: false }` (Cloud SQL) or `ssl: 'require'` (managed PG).

### `DCON003` — pg.Pool without max connection limit (medium)

**Triggers:** `new Pool({ ... })` configuration that does NOT include `max: N` (the max-connections cap).

**DO NOT flag:** Configs with `max:` set. Configs in tests.

**Fix:** Set `max: 10` (or appropriate for your DB tier). Without it, default is 10 in `pg` but Drizzle setups commonly default higher — exhausting DB connections under load.

### `DCON004` — drizzle() without schema option (low)

**Triggers:** `drizzle(pool)` (or `drizzle(client)`) called with no `{ schema }` option as the second argument.

**DO NOT flag:** Calls with `{ schema }` (`drizzle(pool, { schema })`).

**Fix:** Pass the schema option: `drizzle(pool, { schema })`. Without it, the relational query API (`db.query.X.findMany`) is unavailable — limiting Drizzle to the lower-level builder.
