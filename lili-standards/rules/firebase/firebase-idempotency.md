# Firebase — Idempotency

**Source standard §6.**
**Load when:** writing or reviewing Firestore or Pub/Sub triggers that produce side effects.

## Rules

### `IDP001` — Firestore triggers must use context.eventId guard (medium)

**Triggers:** `exports.X = functions.firestore.document(...).onCreate/onUpdate/onWrite/onDelete(async (snap, context) => { ... })` where the body does not reference `context.eventId` for idempotency. Typical pattern: write `eventId` into a `processedEvents` collection at the top of the handler.

**DO NOT flag:** Triggers explicitly using a domain-specific idempotency key (e.g., `if (await isProcessed(snap.id)) return;`). Triggers whose effects are idempotent by construction (the side effect is `set` to a deterministic document path).

**Fix:** Guard with `context.eventId`: check a `processedEvents` collection for `context.eventId` at the top of the function; write it after success. Firebase retries failed triggers — without a guard, side effects can duplicate.

### `IDP002` — Pub/Sub handlers must deduplicate by messageId (medium)

**Triggers:** `exports.X = functions.pubsub.topic(...).onPublish(...)` (or `.schedule(...)`) where the body doesn't reference `context.eventId` or `message.messageId` for dedup.

**DO NOT flag:** Handlers that explicitly dedup. Handlers whose effects are idempotent.

**Fix:** Pub/Sub delivers at-least-once. Dedupe by `context.eventId` (or `message.messageId`) — write it into a `processedMessages` collection at the top of the function; bail if it already exists.
