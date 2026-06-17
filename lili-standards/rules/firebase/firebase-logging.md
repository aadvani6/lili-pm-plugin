# Firebase — Logging

**Source standard §4.1–§4.3.**
**Load when:** writing or reviewing log statements in Firebase / Cloud Functions code.

## Rules

### `LOG001` — Use functions.logger, not console.log (medium)

**Triggers:** `console.log(...)`, `console.warn(...)`, `console.error(...)`, `console.info(...)`, `console.debug(...)` inside a file that imports `firebase-functions` OR has any `exports.X = functions.*` declaration.

**DO NOT flag:** `console.*` inside non-Cloud-Functions files (browser, build scripts). `console.*` inside `if (process.env.NODE_ENV === 'development')` blocks.

**Fix:** Replace with `functions.logger.info` (or .warn/.error/.debug). `console.log` logs as `DEFAULT` severity in Cloud Logging — breaking severity-based filters and alerts.

### `LOG002` — Never log sensitive data (critical)

**Triggers:** A `logger.X(...)` or `console.X(...)` call where the message OR context object includes a variable / property with name matching: `password`, `pwd`, `passwd`, `secret`, `apiKey`, `api_key`, `token`, `accessToken`, `refreshToken`, `idToken`, `jwt`, `fcmToken`, `creditCard`, `card_number`, `cvv`, `ssn`, `socialSecurity`, `dob`, `date_of_birth`, `mrn`, `medicalRecordNumber`, `patientName`, `patientId`. Also fires on literal substrings of user's email, phone, or address being interpolated.

**DO NOT flag:** Variables clearly suffixed `_redacted`, `_hashed`, `_masked`, `_last4`, `Last4`. Test fixtures under `test/` / `__tests__/` with obvious-fake values.

**Fix:** Never log credentials, tokens, PII, or PHI. Sanitize first (`redact(token)`, `token.slice(-4)`), or omit. Logging tokens is a security incident — assume the log was read.

### `LOG003` — Log errors in catch blocks (low)

**Triggers:** A `catch (e) { ... }` block whose body does not contain `logger.error`, `logger.warn`, `logger.exception`, or equivalent. (Overlaps with ERR002 — if the catch is truly empty, prefer ERR002.)

**DO NOT flag:** Catches that DO log. Catches whose entire body is a `throw` of a typed error.

**Fix:** Add `logger.error('<context>', { error: e })` at the top of the catch block before any other handling.

### `LOG004` — Include structured context in all logger calls (low)

**Triggers:** A `logger.info(...)`, `logger.warn(...)`, `logger.error(...)` call with exactly ONE argument (a message string) — no second argument (structured context object).

**DO NOT flag:** Calls with at least one additional argument. Lifecycle markers (`logger.info('startup')`) where context is obvious.

**Fix:** Pass a structured context object: `logger.info('Order created', { orderId, userId, total })`. Enables filtering in Cloud Logging by field.
