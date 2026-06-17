# tRPC — Performance

**Source standard §13.4.**
**Load when:** writing or reviewing public mutations, `findMany` queries, or tRPC server initialization.

## Rules

### `TPRF001` — Public mutation without rate limiting (medium)

**Triggers:** A `publicProcedure.mutation(...)` not preceded by a rate-limit middleware (`.use(rateLimit({ ... }))` or equivalent).

**DO NOT flag:** Mutations with explicit rate-limit middleware. Procedures behind a load balancer / Cloud Armor where rate limiting is enforced upstream (verify by file header comment marker).

**Fix:** Add rate-limit middleware: `publicProcedure.use(rateLimit({ window: '1m', max: 10 })).mutation(...)`. Public mutations without rate limits enable brute-force + abuse.

### `TPRF002` — findMany() without pagination (medium)

**Triggers:** Inside a tRPC procedure, a `db.X.findMany(...)` or `db.select().from(X)` with NO `.limit(N)` / `take: N` clause.

**DO NOT flag:** Queries with explicit `.limit()` or `take`. Internal queries scoped to a single tenant where the row count is bounded by tenant size.

**Fix:** Add cursor-based pagination to the input: `.input(z.object({ take: z.number().max(50), cursor: z.string().optional() }))`.

### `TPRF003` — initTRPC without superjson transformer (low)

**Triggers:** `initTRPC.context<...>().create({ ... })` (or `.create()` with no args) where the config does NOT include `transformer: superjson` (or similar).

**DO NOT flag:** Setups that explicitly include `transformer: superjson`. Setups that pass a custom transformer.

**Fix:** Add `transformer: superjson`: `initTRPC.context<Context>().create({ transformer: superjson })`. Without it, `Date`, `Map`, `Set`, `bigint` are lost in serialization.
