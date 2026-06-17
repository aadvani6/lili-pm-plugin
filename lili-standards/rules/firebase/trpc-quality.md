# tRPC — Quality

**Source standard §13.5.**
**Load when:** writing or reviewing tRPC router definitions, context setup, type exports.

## Rules

### `TQAL001` — AppRouter type not exported (medium)

**Triggers:** A file that defines `const appRouter = t.router({...})` (or `.router({...})`) without `export type AppRouter = typeof appRouter`.

**DO NOT flag:** Files that DO export the AppRouter type. Internal sub-routers.

**Fix:** Add `export type AppRouter = typeof appRouter`. Without it, the client lacks type safety on procedure inputs/outputs.

### `TQAL005` — initTRPC without typed context (medium)

**Triggers:** `initTRPC.create({ ... })` (no `.context<Context>()` between `initTRPC` and `.create`). Or `initTRPC.context()` (parentheses with no type argument).

**DO NOT flag:** `initTRPC.context<Context>().create(...)` — the typed form.

**Fix:** Use the typed form: `initTRPC.context<Context>().create(...)`. Without it, `ctx` is `any` in every procedure — type safety lost.
