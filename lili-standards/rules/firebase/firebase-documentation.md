# Firebase — Documentation

**Source standard §8.1.**
**Load when:** writing or reviewing exported functions or compound Firestore security rules.

## Rules

### `DOC001` — All exported functions require JSDoc (medium)

**Triggers:** `exports.X = ...` declaration (or `export function X(...)` / `export const X = ...`) without a `/** ... */` JSDoc block on the immediately preceding line(s). At minimum: `@description`, `@param`, `@returns`, `@throws` tags.

**DO NOT flag:** Default exports of simple re-exports (`export default someExternal`). Private (non-exported) helpers. Functions with a one-line summary as a `//` comment (different style; source standard requires JSDoc specifically).

**Fix:** Add a JSDoc block above the export with `@description`, `@param {Type} name - desc`, `@returns {Type}`, `@throws {HttpsError}`.

### `DOC002` — Complex security rules require comments (low)

**Triggers:** In a `firestore.rules` file (not general .js/.ts), a `match` block with `allow read/write/create/update/delete: if <condition>` where `<condition>` contains 3 or more compound predicates joined by `&&` or `||`, and no `//` comment on the rule explaining intent.

**DO NOT flag:** Simple single-predicate rules (`allow read: if request.auth != null`). Rules with an obvious one-line comment.

**Fix:** Add a one-line `//` comment above the rule explaining intent: `// Only the order owner or an admin can update line items`.
