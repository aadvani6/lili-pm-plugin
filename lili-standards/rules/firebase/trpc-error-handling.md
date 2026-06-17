# tRPC — Error handling

**Source standard §13.3.**
**Load when:** writing or reviewing tRPC procedure error paths.

## Rules

### `TERR001` — Generic Error instead of TRPCError (medium)

**Triggers:** Inside a tRPC procedure body, `throw new Error(...)` instead of `throw new TRPCError({ code: '...', message: '...' })`.

**DO NOT flag:** `throw new TRPCError(...)`. Generic `Error` thrown in helper modules where the procedure boundary catches and re-throws as TRPCError.

**Fix:** Use `TRPCError` with a gRPC code: `throw new TRPCError({ code: 'NOT_FOUND', message: '...' })`. Codes: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`, `TOO_MANY_REQUESTS`, `INTERNAL_SERVER_ERROR`.

### `TERR002` — TRPCError missing message property (low)

**Triggers:** `throw new TRPCError({ code: '...' })` without a `message:` field.

**DO NOT flag:** TRPCError with `message:`.

**Fix:** Add a descriptive `message`: `throw new TRPCError({ code: 'NOT_FOUND', message: 'Project not found' })`. Clients display the message; without it they show a generic gRPC code.

### `TERR003` — Async procedure without try/catch (medium)

**Triggers:** A `.mutation(async ({ input, ctx }) => { ... })` or `.query(async ({ input, ctx }) => { ... })` whose body contains `await` calls to DB or external services but does not have an outer try/catch.

**DO NOT flag:** Procedures wrapped in middleware that catches errors (`.use(errorBoundary)`). Procedures with explicit per-call try/catch.

**Fix:** Wrap in try/catch and re-throw as TRPCError: `try { ... } catch (e) { logger.error('procedure failed', { e }); throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed' }); }`. Unhandled rejections leak stack traces to clients.

### `TERR004` — TRPCError.cause exposed in public procedure (medium)

**Triggers:** Inside a `publicProcedure`, `throw new TRPCError({ code: '...', message: '...', cause: e })` where `cause` is set. The `cause` field is serialized to clients in public procedures.

**DO NOT flag:** TRPCError without `cause`. TRPCError inside `protectedProcedure` (less risk of leaking sensitive internals).

**Fix:** Strip `cause` from public-facing errors. Log it server-side instead: `logger.error('...', { cause: e }); throw new TRPCError({ code, message })`. `cause` leaks stack traces, file paths, internal types.
