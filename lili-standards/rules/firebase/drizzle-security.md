# Drizzle — Security

**Source standard §14.1.**
**Load when:** writing or reviewing Drizzle SQL builders, raw SQL, connection strings, DB result handling.

## Rules

### `DSEC001` — sql.raw() with user input — SQL injection (critical)

**Triggers:** `sql.raw(...)` or `sql.identifier(...)` called with any value that traces to: a function argument from a request handler, a property of `input`, a property of `ctx.user`, `req.body`, `req.query`. Detection: the argument is not a literal string and not obviously from a constant.

**DO NOT flag:** `sql.raw(KNOWN_CONSTANT)` where `KNOWN_CONSTANT` is a module-level string literal. The tagged template literal form `` sql`...${param}...` `` (which is safe; Drizzle parameterizes).

**Fix:** Never pass user input to `sql.raw()` or `sql.identifier()`. Use the tagged template literal form: `` sql`SELECT * FROM users WHERE id = ${userId}` ``. Drizzle parameterizes tagged templates; `.raw()` does not.

### `DSEC002` — sql.identifier()/.as() with dynamic input (CVE) (critical)

**Triggers:** `sql.identifier(x)` or `.as(x)` where `x` is not a string literal AND not validated against an allowlist (a `Set` or array of known-safe identifiers, with `.has(x) || throw`).

**DO NOT flag:** Calls where `x` is validated against an explicit allowlist (`if (!ALLOWED_COLUMNS.has(x)) throw new Error('invalid column')`).

**Fix:** CVE GHSA-gpj5-g38j-94v9 (Apr 2026): `sql.identifier()` with dynamic input enables SQL injection via crafted identifier names. Validate against an allowlist: `if (!ALLOWED.has(col)) throw`; only then pass to `sql.identifier(col)`.

### `DSEC003` — Hardcoded database connection string (critical)

**Triggers:** A `Pool({ connectionString: '...' })`, `new Client({ connectionString: '...' })`, `drizzle('postgres://...')`, or `drizzle(postgres('...'))` call where the connection string is a literal containing `postgres://`, `mysql://`, `postgresql://`, or `mongodb://` with embedded credentials.

**DO NOT flag:** Calls reading from `process.env.DATABASE_URL`. Test fixtures with obvious-fake hosts.

**Fix:** Move the connection string to `process.env.DATABASE_URL`. Never commit credentials. Rotate the leaked value immediately.

### `DSEC004` — DATABASE_URL! without existence check (medium)

**Triggers:** `process.env.DATABASE_URL!` (the TypeScript non-null assertion) used without a preceding `if (!process.env.DATABASE_URL) throw ...` validation at module load.

**DO NOT flag:** Code that explicitly checks `if (!process.env.DATABASE_URL) throw new Error('...')` before using it. Tests.

**Fix:** Validate at startup: `if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')`. Then use without the non-null assertion. The `!` silently coerces `undefined`, breaking at runtime instead of at startup.

### `DSEC005` — Raw DB result returned from API (medium)

**Triggers:** A tRPC procedure body (or REST handler) that returns the direct result of `db.select()` / `db.X.findMany()` / `db.query.X.findMany()` without mapping to a DTO type.

**DO NOT flag:** Returns that explicitly map: `return rows.map(r => ({ id: r.id, name: r.name, ... }))`. Returns of a single field (`return { id: row.id }`).

**Fix:** Map to a DTO before return: `return rows.map(r => ({ id: r.id, ... }))`. Raw DB rows couple the API surface to the DB schema — schema changes silently change the API contract.
