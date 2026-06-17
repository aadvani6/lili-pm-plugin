# Firebase — Performance and pagination

**Source standard §6.1–§6.2.**
**Load when:** writing or reviewing Firestore queries — filters, ordering, limits, pagination, loops.

## Rules

### `PER001` — All queries must have .limit() (medium)

**Triggers:** A `.get()` call on a query chain that does NOT include `.limit(N)` AND does NOT include `.doc(...)`. Examples that fire: `db.collection('orders').where('status','==','open').get()`, `db.collection('users').orderBy('createdAt').get()`.

**DO NOT flag:** Single-doc reads (`.doc('id').get()`). Chains with `.limit(...)`. Chains used for aggregations only via `.count()`.

**Fix:** Add `.limit(N)` (e.g., `.limit(50)`) and use cursor-based pagination with `.startAfter(...)`. Unbounded queries are the leading cause of unexpected Firebase billing spikes.

### `PER002` — No Firestore reads inside loops (high)

**Triggers:** A `for (...)`, `for...of`, `for...in`, `while`, `forEach`, or `.map(async ...)` loop body containing `await db.collection(...).doc(...).get()` or `await db.collection(...).get()`.

**DO NOT flag:** `Promise.all(items.map(id => db.collection('X').doc(id).get()))` — recommended batched-read pattern. Loops that read from non-Firestore sources.

**Fix:** Convert to `Promise.all(items.map(id => db.collection('X').doc(id).get()))` for parallel reads. Serial reads in a loop are N round-trips; batched is one.

### `PER003` — Compound queries need composite index comments (low)

**Triggers:** A query chain combining two or more of `.where(...)` / `.orderBy(...)` on the same `.collection(...)` call (e.g., `.where('a','==',x).where('b','==',y).orderBy('createdAt')`) without a preceding `//` comment naming the required composite index.

**DO NOT flag:** Single-field queries. Test fixtures.

**Fix:** Add a `//` comment above the query: `// Requires composite index: orders[status ASC, createdAt DESC]`. Firestore errors at runtime without the index — surfacing it in the diff prevents deploy-time failure.

### `PAG001` — No .offset() pagination (high)

**Triggers:** Any call to `.offset(N)` in a Firestore query chain.

**DO NOT flag:** `.offset` on a non-Firestore source (sql.js, Drizzle — covered separately).

**Fix:** Replace `.offset(N)` with cursor pagination: `.startAfter(lastDoc).limit(N)`. Firestore `.offset()` charges for all skipped documents — a billing trap.
