# Firebase — Auth

**Source standard §5 + §5.2.**
**Load when:** writing or reviewing custom claims management or ID token verification.

## Rules

### `AUT001` — Validate custom claims payload size (< 1000 bytes) (medium)

**Triggers:** A call to `admin.auth().setCustomUserClaims(uid, claims)` where `claims` is an object literal that looks large (many keys; nested objects; arrays). LLM judgment: flag when the literal has > 10 top-level keys OR any deeply-nested array literal.

**DO NOT flag:** Calls with a clearly small claims object (1–5 simple keys). Calls where the claims come from a variable (cannot statically check size).

**Fix:** Custom claims are limited to 1000 bytes. Validate `JSON.stringify(claims).length < 1000` before setting; reject or refactor (move large data to Firestore + read in security rules). Oversized claims silently drop.

### `AUT002` — Use checkRevoked: true for sensitive endpoints (medium)

**Triggers:** A call to `admin.auth().verifyIdToken(token)` (no second argument) inside a function that performs sensitive operations (writes, payments, admin actions). LLM judgment: flag when the verifying function also performs a privileged mutation.

**DO NOT flag:** `verifyIdToken(token, true)` (checkRevoked enabled). Read-only endpoints (no mutation visible).

**Fix:** Use `verifyIdToken(token, true)` (the `true` argument enables `checkRevoked`). Without it, revoked tokens remain valid until natural expiry (up to 1 hour).
