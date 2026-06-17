# tRPC — Security

**Source standard §13.1.**
**Load when:** writing or reviewing tRPC procedures — public vs protected, input validation, role checks, WebSocket setup.

## Rules

### `TSEC001` — publicProcedure on sensitive operation (medium)

**Triggers:** A procedure defined as `publicProcedure.mutation(...)` or `publicProcedure.query(...)` whose name OR input/output schema involves a sensitive resource: `delete*`, `remove*`, `admin*`, `secret*`, `pay*`, `bill*`, `withdraw*`, `transfer*`, or accesses user-level data (`user*`, `account*`, `profile*`).

**DO NOT flag:** Procedures clearly intended as public (`getPublicConfig`, `listAvailableProducts`).

**Fix:** Convert to `protectedProcedure` (or a more specific role-checked procedure). Sensitive mutations must require authentication.

### `TSEC002` — protectedProcedure missing role check (AuthN ≠ AuthZ) (high)

**Triggers:** A `protectedProcedure.mutation(...)` (or `.query(...)`) whose body modifies a tenant- or role-bounded resource (`Project`, `Tenant`, `User`, billing, settings) without a visible `ctx.user.role` check or equivalent (a custom procedure like `adminProcedure` would count as a role check).

**DO NOT flag:** Procedures that delegate role check to a middleware (`.use(requireRole('admin'))`). Read-only queries scoped automatically by `ctx.user.id`.

**Fix:** Authentication is not authorisation. Add a role check: `if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });`. Or define `adminProcedure = protectedProcedure.use(requireRole('admin'))`.

### `TSEC003` — Procedure missing .input() Zod validation (high)

**Triggers:** A `publicProcedure`/`protectedProcedure` chained with `.mutation(async ({ input }) => { ... })` or `.query(async ({ input }) => { ... })` WITHOUT a preceding `.input(z.object({...}))` call.

**DO NOT flag:** Procedures with `.input(...)`. Procedures that genuinely take no input (`.query(async ({ ctx }) => { ... })` with no `input` parameter).

**Fix:** Add Zod input validation: `.input(z.object({ id: z.string().uuid() })).mutation(...)`. Without it, the input is `unknown` — type-confusion and injection are unmitigated.

### `TSEC004` — z.string() without constraints (medium)

**Triggers:** Inside `.input(z.object({ ... }))`, a field declared as `z.string()` with no `.min(...)`, `.max(...)`, `.uuid()`, `.email()`, `.url()`, `.regex(...)`, or other constraint.

**DO NOT flag:** `z.string()` followed by a constraint (`.min(1).max(255)`).

**Fix:** Add constraints: `z.string().min(1).max(255)`, or use a semantic helper: `.uuid()`, `.email()`, `.url()`. Unbounded strings are a memory/DoS vector.

### `TSEC005` — publicProcedure exposes all rows (findMany no where) (high)

**Triggers:** Inside a `publicProcedure` body, a `db.X.findMany()` or `db.select().from(table)` with NO `.where(...)` clause and no `.limit(...)`.

**DO NOT flag:** Calls with a `where` clause that scopes by tenant / public-flag. Calls with an explicit `// @public-list` comment marker.

**Fix:** Public endpoints must scope queries. Add `.where(eq(X.publicVisible, true))` or convert to `protectedProcedure` that scopes by `ctx.user.tenantId`.

### `TSEC006` — WebSocket without DoS protection (high)

**Triggers:** A tRPC WebSocket setup (`applyWSSHandler({...})` or `createWSSContext(...)`) without an obvious rate-limit or connection-limit middleware.

**DO NOT flag:** Setups that include `wss.on('connection', limitConnections(...))` or use a documented middleware (`ws-rate-limit`, similar).

**Fix:** Add per-IP connection limits and rate-limit middleware. WebSocket without DoS protection is the CVE GHSA-pj3v-9cm8-gvj8 attack vector.
