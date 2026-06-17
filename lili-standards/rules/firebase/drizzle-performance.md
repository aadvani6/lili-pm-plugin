# Drizzle — Performance

**Source standard §14.3.**
**Load when:** writing or reviewing Drizzle queries — loops, limits, parallel awaits, filtered columns.

## Rules

### `DPRF001` — db.select() inside loop — N+1 problem (high)

**Triggers:** A `for (...)`, `for...of`, `forEach`, `.map(async ...)` loop body that contains `await db.select(...)` / `await db.X.findFirst(...)` / `await db.query.X.findFirst(...)`.

**DO NOT flag:** `Promise.all(items.map(id => db.select(...)))` — concurrent but still N queries. (Flag as a softer finding suggesting `inArray`.) Loops with `await db.X.findMany({ where: inArray(id, ids) })` outside the loop and lookups inside.

**Fix:** Replace per-row queries with a single `inArray` query: `const rows = await db.select().from(X).where(inArray(X.id, ids))`. Then look up in-memory: `const byId = new Map(rows.map(r => [r.id, r]))`.

### `DPRF002` — db.select() without .limit() (medium)

**Triggers:** `db.select().from(X)` or `db.query.X.findMany({...})` with NO `.limit(N)` / `limit: N` and no `where` clause that constrains by primary key.

**DO NOT flag:** Queries with `.limit()` / `limit:`. Queries clearly intended to fetch a single row by PK (`.where(eq(X.id, id))`).

**Fix:** Add `.limit(N)`: `db.select().from(X).limit(50)`. Without it, a full-table scan returns at production scale. Use cursor pagination (`.where(gt(X.id, lastId)).limit(50)`).

### `DPRF003` — Sequential await db calls (low)

**Triggers:** Two or more `await db.X` calls in the same function body where the second does not depend on the first.

**DO NOT flag:** Sequential calls where the second clearly depends on the first's result. `await db.transaction(async (tx) => { ... })` blocks.

**Fix:** Parallelize with `Promise.all`: `const [a, b] = await Promise.all([db.select().from(X), db.select().from(Y)])`.

### `DPRF004` — eq() filter without schema index (low)

**Triggers:** A `db.select().from(X).where(eq(X.col, ...))` query where `X.col` is NOT clearly indexed in the schema file. LLM judgment: flag if the column name intuitively needs an index for the query pattern shown (e.g., filtering by `userId`, `tenantId`, `status` on a large table).

**DO NOT flag:** Primary keys. Columns explicitly indexed (`index('idx').on(X.col)` in the schema).

**Fix:** Add an index in the schema: `index('idx_x_col').on(X.col)`. Filtered columns on large tables without an index trigger sequential scans.
