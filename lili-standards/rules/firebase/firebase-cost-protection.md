# Firebase — Cost protection

**Source standard §6.**
**Load when:** writing or reviewing Cloud Functions exports, trigger loops, or collectionGroup security rules.

## Rules

### `CST001` — Set maxInstances on Cloud Functions (medium)

**Triggers:** `exports.X = functions.https.*` or `exports.X = functions.firestore.*` etc. where the export is NOT wrapped in `functions.runWith({ maxInstances: N, ... })`.

**DO NOT flag:** Exports already inside `runWith({ maxInstances: ... })` or `runWith({ ..., maxInstances: ... })`. Scheduled functions (`functions.pubsub.schedule(...)`) where unlimited scaling isn't a concern.

**Fix:** Wrap with `functions.runWith({ maxInstances: 100 })` (pick a number appropriate for your scale). Unlimited scaling during a spike — legitimate or attack — drives unbounded billing.

### `CST002` — Prevent infinite trigger loops (critical)

**Triggers:** `exports.X = functions.firestore.document('A/{id}').onWrite(async (change, context) => { ... })` where the body writes to the SAME collection (`db.collection('A').doc(...).set/.update(...)`) without an explicit guard.

**DO NOT flag:** Writes to the same document that explicitly check whether the change is from the trigger itself (`if (change.after.data().processed) return`). Writes to a sibling subcollection.

**Fix:** Add a guard at top of trigger: `if (change.after.data().updatedByTrigger) return;`. Write the flag on the side effect (`{ ..., updatedByTrigger: true }`). Otherwise the trigger fires on its own writes — infinite loop, runaway billing.

### `CST003` — Scope collectionGroup security rules (medium)

**Triggers:** In a `firestore.rules` file, a rule of the form `match /{path=**}/X/{docId}` (collectionGroup) with `allow read/write: if <some condition>` that does NOT include a tenant or owner scope check.

**DO NOT flag:** collectionGroup rules with explicit scope (`if request.auth.token.tenantId == resource.data.tenantId`).

**Fix:** Scope the collectionGroup rule to a tenant or owner field: `allow read: if request.auth != null && request.auth.token.tenantId == resource.data.tenantId`. Unscoped rules over-expose data across the entire database.
