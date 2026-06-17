# Firebase — Storage

**Source standard §5.**
**Load when:** writing or reviewing `storage.rules` files.

## Rules

### `STG001` — No open Cloud Storage rules (critical)

**Triggers:** In a `storage.rules` file (`rules_version = '2'; service firebase.storage`), a rule of the form `allow read, write: if true` or `allow write: if true`. Also `if request.auth != null` for write access on any path that may contain PII (`/{userId}/...`, `/personal/...`).

**DO NOT flag:** Read-only public paths used for legitimate purposes (`/public/{file=**}` with `allow read: if true; allow write: if false`).

**Fix:** Replace `if true` with least-privilege: `allow write: if request.auth != null && request.auth.uid == resource.metadata.ownerId`. Open writes allow anyone to overwrite files including other tenants'.

### `STG002` — Validate file size and content-type in rules (medium)

**Triggers:** In a `storage.rules` file, a write rule (`allow write: if ...`) that gates only on auth (`if request.auth != null`) without checking `request.resource.size < N` and `request.resource.contentType.matches('...')`.

**DO NOT flag:** Rules with explicit size + content-type checks.

**Fix:** Add size + content-type checks: `allow write: if request.auth != null && request.resource.size < 5 * 1024 * 1024 && request.resource.contentType.matches('image/.*')`. Auth-only rules permit any size or MIME type.
