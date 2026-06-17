# Firebase — Error handling

**Source standard §3.1–§3.3.**
**Load when:** writing or reviewing async Firebase / Firestore / RTDB / Storage calls, Cloud Functions error responses, or transactions.

## Rules

### `ERR001` — All async Firebase ops must have error handling (high)

**Triggers:** An `await` call on a Firebase / Firestore / RTDB / Storage method (`.get()`, `.set()`, `.add()`, `.update()`, `.delete()`, `.commit()`, `.runTransaction()`, `.read()`, `.write()`) NOT inside a `try { ... } catch` block AND without a `.catch(...)` chained.

**DO NOT flag:** Reads inside test fixtures (`test/`, `__tests__/`, `*.test.{js,ts}`, `*.spec.{js,ts}`). Calls at the top of a function whose surrounding function wraps everything in a try/catch (verify by scanning surrounding 15 lines).

**Fix:** Wrap the Firebase call in try/catch and log the error, then rethrow as a `functions.https.HttpsError('internal', '...')` so clients receive structured errors.

### `ERR002` — No empty catch blocks (high)

**Triggers:** A `catch (e) { }` or `catch { }` block whose body is empty, contains only whitespace, contains only a comment, or contains only `return;` / `continue;` with no logging.

**DO NOT flag:** Blocks that explicitly log then suppress (e.g., `catch (e) { logger.warn('expected race', { e: e.message }); /* expected */ }`). Blocks that re-throw a typed error.

**Fix:** Empty catch blocks hide failures silently. Log with `logger.error('...', { error: e })` and either rethrow as `HttpsError` or handle explicitly.

### `ERR003` — Use HttpsError, not generic Error (medium)

**Triggers:** Inside a Cloud Function body (`functions.https.onCall` / `functions.https.onRequest`), a `throw new Error(...)` statement. Generic `Error` doesn't map to gRPC status codes.

**DO NOT flag:** Internal helper functions inside the same file that are caught + re-thrown as `HttpsError` by the outer handler. Non-Cloud-Function code paths.

**Fix:** Use `functions.https.HttpsError` with an approved code (`unauthenticated` / `permission-denied` / `not-found` / `invalid-argument` / `resource-exhausted` / `internal`). Generic `Error` strips gRPC status from the client response.

### `ERR004` — RTDB listeners require error callbacks (high)

**Triggers:** `.on('value', cb)`, `.on('child_added', cb)`, `.on('child_changed', cb)`, `.on('child_removed', cb)`, `.on('child_moved', cb)` with only ONE callback argument. The second argument (error callback) is missing.

**DO NOT flag:** Calls that DO pass an error callback as the second argument. `.once(...)` calls — those return a promise; promise error handling is covered by ERR001.

**Fix:** Add an error callback: `.on('value', dataHandler, (err) => logger.error('RTDB error', { err }))`.

### `ERR005` — Wrap runTransaction() in try/catch (medium)

**Triggers:** `db.runTransaction(async (t) => {...})` (or `.runTransaction(...)` on a doc/collection ref) NOT wrapped in a try/catch at the call site.

**DO NOT flag:** Calls inside a function whose outer body is wrapped in try/catch.

**Fix:** Wrap `runTransaction` in try/catch. Transactions can fail with contention (`failed-precondition`) or aborted errors that must be handled explicitly.
