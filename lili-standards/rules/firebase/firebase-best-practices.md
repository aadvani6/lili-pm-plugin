# Firebase — Best practices

**Source standard §6.3 + §7.**
**Load when:** writing or reviewing app initialization, counters/timestamps, listener cleanup, batch ops.

## Rules

### `BP001` — Guard initializeApp() with getApps() (medium)

**Triggers:** A call to `admin.initializeApp()` or `firebase.initializeApp()` NOT guarded by `if (!admin.apps.length)` or `if (getApps().length === 0)`.

**DO NOT flag:** Calls inside an idempotent module-load pattern using a singleton wrapper (`getOrInitApp()`). Calls inside tests.

**Fix:** Guard with `if (!admin.apps.length) admin.initializeApp()` (Admin SDK) or `if (getApps().length === 0) initializeApp()` (modular). Re-initializing throws at runtime in Cloud Functions cold + warm starts.

### `BP002` — Use FieldValue.increment() for counters (high)

**Triggers:** A read-modify-write pattern on a counter field: `const doc = await ref.get(); await ref.update({ count: doc.data().count + 1 })`. Specifically — `.get()` followed by `.update({ field: data.field + N })` or `.set({ field: data.field + N })`.

**DO NOT flag:** Updates using `admin.firestore.FieldValue.increment(N)` (or modular `increment(N)`). Updates in a transaction where the read + write are inside `runTransaction` (concurrency-safe).

**Fix:** Use `admin.firestore.FieldValue.increment(1)`: `ref.update({ count: FieldValue.increment(1) })`. Read-modify-write counters race under concurrent writes and silently lose increments.

### `BP003` — Store onSnapshot() unsubscribe function (medium)

**Triggers:** A call to `.onSnapshot(cb)` whose return value is NOT assigned to a variable. Example: `db.collection('orders').onSnapshot(snap => { ... });` (no `const unsub = ...`).

**DO NOT flag:** Calls that DO assign the return value. Calls inside a class's `componentDidMount`-equivalent where the unsubscribe is stored on `this`.

**Fix:** Store the unsubscribe: `const unsub = db.collection('X').onSnapshot(...)`; call `unsub()` in cleanup. Undetached listeners cause memory leaks and runaway read costs.

### `BP004` — Use FieldValue.serverTimestamp() (low)

**Triggers:** A `.set({...})`, `.add({...})`, or `.update({...})` call where data includes a field named `createdAt`, `updatedAt`, `timestamp`, `time`, or similar, assigned to `new Date()`, `Date.now()`, `new Date().toISOString()`, or `dayjs()` / `moment()`.

**DO NOT flag:** Assignments using `admin.firestore.FieldValue.serverTimestamp()` (Admin SDK) or `serverTimestamp()` (modular). Assignments using server-time variables clearly derived from `serverTimestamp` upstream.

**Fix:** Use `admin.firestore.FieldValue.serverTimestamp()` (or modular `serverTimestamp()`). `new Date()` uses the client clock which may be skewed by minutes.

### `BP005` — Batch operations must stay under 500 (medium)

**Triggers:** A `db.batch()` followed by `.set/.update/.delete` calls in a loop where the loop's bound exceeds 500 (or is unbounded).

**DO NOT flag:** Batches where the loop bound is statically ≤ 500 (e.g., `for (let i = 0; i < 100; i++)`). Loops that chunk into batches of 500 explicitly (`if (i % 500 === 499) { await batch.commit(); batch = db.batch(); }`).

**Fix:** Firestore batches are hard-limited to 500 operations. Chunk the input into 500-op batches: commit and start a new batch when the count hits 500.
