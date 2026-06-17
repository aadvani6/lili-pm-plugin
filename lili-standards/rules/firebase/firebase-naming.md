# Firebase — Naming

**Source standard §2.1–§2.2.**
**Load when:** writing or reviewing Firestore collection / document IDs, Cloud Functions exports, or `functions.config()` keys.

## Rules

### `NAM001` — Collection names must be plural camelCase (high)

**Triggers:** A call to `db.collection('X')` (or `firestore().collection('X')`, `admin.firestore().collection('X')`) where `X` is in PascalCase, snake_case, SCREAMING_CASE, or singular form. Examples: `collection('OrderItems')`, `collection('order_items')`, `collection('Orders')`, `collection('USER')`.

**DO NOT flag:** Plural camelCase names (`orderItems`, `users`, `paymentMethods`). Names with version segments (`usersV2`). Names from a config object (`collection(CONFIG.usersCollection)`).

**Fix:** Rename to plural camelCase: `OrderItems` → `orderItems`. Update security rules + dependent queries in the same PR.

### `NAM002` — Document IDs must not be sequential integers (medium)

**Triggers:** `db.collection('X').doc('1')`, `doc('123')`, `doc('customer1')` — any small numeric or numeric-suffixed-noun ID passed as a string literal.

**DO NOT flag:** Auto-generated IDs (`doc()` with no args), UUIDs (`doc(uuid())`, `doc(crypto.randomUUID())`), auth UIDs (`doc(user.uid)`), or IDs from a function call / variable. IDs from test fixtures under `test/` or `__tests__/`.

**Fix:** Use auto-generated document IDs (`doc()` with no args) or UUIDs (`crypto.randomUUID()`). Sequential IDs create write hotspots at scale.

### `NAM003` — Cloud Function exports must be camelCase (medium)

**Triggers:** `exports.X = functions.https.*` or `exports.X = functions.firestore.*` etc., where `X` is in `PascalCase` or `snake_case`. Examples: `exports.CreateOrder`, `exports.create_order`, `exports.OnUserCreated`.

**DO NOT flag:** camelCase names that may look uppercase due to a leading acronym (`exports.HTTPHandler`).

**Fix:** Rename to camelCase: `CreateOrder` → `createOrder`. Trigger functions follow the `onEntityAction` pattern (e.g., `onUserCreated`).

### `NAM004` — Environment config keys should be snake_case (low)

**Triggers:** `functions.config().X.Y` where `Y` is PascalCase or camelCase. Example: `functions.config().stripe.SecretKey`.

**DO NOT flag:** Keys already snake_case (`functions.config().stripe.secret_key`). Reads from `process.env` (SCREAMING_SNAKE_CASE is correct there).

**Fix:** Use snake_case: `stripe.SecretKey` → `stripe.secret_key`.
