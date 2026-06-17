# tRPC — Logging

**Source standard §13.**
**Load when:** writing or reviewing tRPC router definitions and server adapters.

## Rules

### `TLOG001` — Router without logging/timing middleware (low)

**Triggers:** A tRPC router definition (`t.router({...})`) where no procedure uses a logging middleware (`.use(logger)` / `.use(timing)`).

**DO NOT flag:** Routers where logging middleware IS attached. Trivial test routers.

**Fix:** Add a logging middleware to track per-procedure latency: `.use(loggerMiddleware)`. Without it, slow procedures hide in production.

### `TLOG002` — Server adapter without onError handler (medium)

**Triggers:** `createNextApiHandler({...})`, `fetchRequestHandler({...})`, `createHTTPHandler({...})`, `applyWSSHandler({...})` configurations without an `onError: (...)` field.

**DO NOT flag:** Adapters with `onError` set.

**Fix:** Add `onError: ({ error, path }) => logger.error('procedure error', { path, error })`. Without it, procedure errors are silently dropped.
