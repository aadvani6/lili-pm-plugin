# Firebase — Cold start and resource management

**Source standard §6.3.**
**Load when:** writing or reviewing Cloud Functions module-level code, heavy SDK usage, or /tmp file handling.

## Rules

### `CLD001` — Lazy-load heavy dependencies (medium)

**Triggers:** `import` or `require()` at the top of a Cloud Functions file (file with `exports.X = functions.*`) of a known-heavy package: `puppeteer`, `playwright`, `sharp`, `tensorflow`, `@google-cloud/aiplatform`, `pdf-lib`, `@sendgrid/mail`, `aws-sdk`, `googleapis`. These extend cold start by 1–5+ seconds.

**DO NOT flag:** Imports of light SDKs (`firebase-admin`, `firebase-functions` themselves — these are required). Imports inside non-Functions files.

**Fix:** Lazy-load inside the function body: `const sharp = require('sharp')` instead of at the top. Top-level heavy imports run on every cold start, adding seconds to user-facing latency.

### `CLD003` — Use preferRest: true in Admin SDK (medium)

**Triggers:** A Cloud Functions file that calls `admin.firestore()` without first calling `admin.firestore().settings({ preferRest: true })`.

**DO NOT flag:** Files using only RTDB / Storage. Tests.

**Fix:** Call `admin.firestore().settings({ preferRest: true })` once at module load. gRPC initialization adds 2–5 seconds to every cold start; REST mode avoids it.

### `CLD004` — No setTimeout/setInterval in functions (critical)

**Triggers:** `setTimeout(...)` or `setInterval(...)` inside a Cloud Function body (`exports.X = functions.*`).

**DO NOT flag:** `setTimeout` inside Promise-returning wrappers where the entire `setTimeout` is awaited (rare but legitimate for backoff). Tests.

**Fix:** Cloud Functions terminate when the returned Promise resolves. `setTimeout` callbacks fire after termination, against a torn-down environment — they error or trigger duplicate billing. For delayed work, use Cloud Tasks.

### `CLD005` — Clean up /tmp files after processing (medium)

**Triggers:** A Cloud Functions file that writes to `/tmp/` (`fs.writeFile('/tmp/...', ...)` / `fs.writeFileSync('/tmp/...', ...)` / `fs.createWriteStream('/tmp/...')`) without a corresponding `fs.unlink('/tmp/...')` cleanup before function return.

**DO NOT flag:** Writes inside test fixtures. Writes followed by an explicit cleanup pattern (try/finally with `fs.unlink`).

**Fix:** Add `fs.unlinkSync(tmpPath)` in a `finally` block (or `fs.promises.unlink` for async). `/tmp` is RAM-backed; uncleaned files inflate memory and trigger OOM cold starts.
