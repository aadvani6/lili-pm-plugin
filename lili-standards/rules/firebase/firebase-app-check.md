# Firebase — App Check

**Source standard §5.4.**
**Load when:** writing or reviewing HTTP / callable Cloud Functions for abuse protection.

## Rules

### `APC001` — HTTP functions should enforce App Check (medium)

**Triggers:** `exports.X = functions.https.onRequest(...)` (NOT onCall — onCall handles App Check natively per APC002) where the function does NOT verify the `X-Firebase-AppCheck` header or call `admin.appCheck().verifyToken(...)`.

**DO NOT flag:** Functions explicitly marked as accepting unauthenticated traffic with a `// @public-endpoint` comment. Functions behind IAP or Cloud Armor with bot-management.

**Fix:** Add at top: `const appCheckToken = req.header('X-Firebase-AppCheck'); if (!appCheckToken) return res.status(401).send(); await admin.appCheck().verifyToken(appCheckToken);`. Unprotected HTTP functions are abuse vectors.

### `APC002` — Callable functions should verify context.app (medium)

**Triggers:** `exports.X = functions.https.onCall(...)` defined WITHOUT `functions.runWith({ enforceAppCheck: true })`. With `enforceAppCheck: true`, Cloud Functions auto-rejects requests without a valid App Check token; without it, `context.app` is null and the function silently accepts any caller.

**DO NOT flag:** Functions where `runWith({ enforceAppCheck: true })` is present. Public-by-design functions with a `// @public-endpoint` comment.

**Fix:** Wrap with `functions.runWith({ enforceAppCheck: true }).https.onCall(...)`. Without it, `context.app` is null — App Check provides no protection.
