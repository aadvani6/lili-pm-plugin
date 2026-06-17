# Firebase — Security

**Source standard §5.1–§5.5.**
**Load when:** writing or reviewing Firebase Admin usage, security rules (firestore.rules / storage.rules), Cloud Functions auth/input validation.

## Rules

### `SEC001` — No hardcoded API keys or credentials (critical)

**Triggers:** A variable / property / function argument assigned a string literal that looks like a credential. Detection patterns:
- **Name match:** variable/property contains `apiKey`, `api_key`, `secretKey`, `secret_key`, `password`, `passwd`, `token`, `auth`, `credential`, `privateKey`, `accessKey`, `clientSecret`, `dbPassword`, `connectionString`, `serviceAccount` AND RHS is a string literal of ≥ 8 chars (not from `process.env`, `functions.config()`, Secret Manager, or imported from a config module).
- **Pattern match:** literal strings matching `sk-[A-Za-z0-9_-]{20,}`, `ghp_[A-Za-z0-9]{36}`, `AIza[A-Za-z0-9_-]{35}`, PEM block headers `-----BEGIN.*KEY-----`, full Firebase service-account-JSON shape (object literal with `private_key`, `client_email`, `private_key_id`).

**DO NOT flag:** Reads from `process.env.X`, `functions.config()`, or Secret Manager. Test fixtures under `test/` / `__tests__/` with obvious-fake values.

**Fix:** Move secret to `process.env.VAR_NAME` (loaded via `functions.config()` or Secret Manager). Rotate the leaked value immediately.

### `SEC002` — firebase-admin must be server-side only (critical)

**Triggers:** `import * as admin from 'firebase-admin'` or `const admin = require('firebase-admin')` in a file reachable from a client entry point. Client-side indicators: file under `client/`, `web/`, `public/`, `src/components/`, `src/pages/` (Next.js client routes, NOT `pages/api/`), `App.tsx`, `index.tsx`. Also fires when `firebase-admin` is imported in a file that also imports `firebase/app` or `firebase/auth/web-extension`.

**DO NOT flag:** `firebase-admin` in files under `functions/`, `server/`, `api/`, `lib/server/`, or any path explicitly marked server-only (`// @server-only` comment in the file header).

**Fix:** Move all `firebase-admin` usage to Cloud Functions or a trusted server module. Admin SDK bypasses all Firestore security rules — bundling it into client code is a full-database-access vulnerability.

### `SEC003` — onCall functions must check context.auth (medium)

**Triggers:** Inside `exports.X = functions.https.onCall(async (data, context) => { ... })`, the function body does NOT contain an early `if (!context.auth)` check that throws `HttpsError('unauthenticated', ...)`. Scan the first ~10 statements for an `auth` guard.

**DO NOT flag:** Functions intentionally supporting unauthenticated access AND with an explicit `// @public-endpoint` comment marker. Functions delegating auth checks to a helper called in the first statement (`requireAuth(context); ...`).

**Fix:** Add as the first check: `if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Sign in required.')`.

### `SEC004` — No open Firestore rules (allow write: if true) (critical)

**Triggers:** In a `firestore.rules` file, a rule of the form `allow read: if true`, `allow write: if true`, `allow create/update/delete: if true`, or `allow read, write: if true`. Also fires on `if request.auth != null` for `write` access on collections that may contain PII / PHI (collections named `users`, `patients`, `orders`, `payments`, `claims`, `medical*`, `customer*`, `personal*`).

**DO NOT flag:** `allow read, write: if false` (default-deny). Rules conditional on document-field checks (`if request.auth.uid == resource.data.ownerId`). Rules in tests.

**Fix:** Replace `if true` with a least-privilege predicate: `if request.auth != null && request.auth.uid == resource.data.ownerId`. Open writes expose the entire database publicly.

### `SEC005` — Validate all user-supplied data before writing (medium)

**Triggers:** Inside an onCall/onRequest function body, a `.set(data)` / `.add(data)` / `.update(data)` call where `data` traces directly to the function's `data` parameter without an intervening validation step (no `joi.validate`, `zod.parse`, `superstruct`, or manual `if (!data.X || typeof data.X !== 'Y')` guards).

**DO NOT flag:** Validation done in a helper called before the write. Writes of a freshly constructed object that maps only specific fields (`.set({ id, status: 'pending' })`).

**Fix:** Validate user input before write with Zod / Joi / Yup, or explicit type/range checks. Raw user data into Firestore enables injection of unexpected fields and types.
