---
name: firebase-standards
description: "LiLi's Firebase / tRPC / Drizzle coding standards as an on-demand reference for engineers writing or reviewing JavaScript / TypeScript on the LiLi stack. Loads only the relevant rule file into context, not all ~24 rule files at once. Use when: writing new code touching Firestore / Cloud Functions / Firebase Auth / Cloud Storage (\"follow Lili Firebase standards\", \"make this Firebase-compliant\"), defining tRPC procedures / routers (\"check this tRPC code\"), writing Drizzle schemas / queries / migrations (\"is this Drizzle-compliant\"), or fixing a code-review-agent finding on a JS/TS PR. Output is plain-English markdown findings with concrete fixes — not the JSON FindingSet that the code-review-agent emits."
---

# Firebase / tRPC / Drizzle standards — engineer-facing reference

You are helping a LiLi engineer write or review JS / TS code on LiLi's stack: Firebase (Firestore, Cloud Functions, Auth, Storage), tRPC, Drizzle ORM. The 85 rules are split across rule-set-prefixed files under `rules/firebase/` — load only what's relevant.

**Source standard:** "Firebase Development Standards & Best Practices" v1.1 (May 2026).
**Output style:** plain-English markdown — rule-set-grouped findings + concrete fixes. Not JSON (that's the [`lili-code-review-agent`](https://github.com/lilisolutionsai/lili-compliance-skills) consumer).

## When this skill is invoked, do this

### 1. Identify which rule sets apply to the file

The standard covers three stacks. Per file, determine which apply by inspecting imports and declarations:

| Detect this in the file | Apply this rule set |
|---|---|
| Imports `firebase-admin`, `firebase-functions`, `firebase/firestore`, `firebase/database`, `firebase/auth`, `firebase/storage` — OR — has Cloud Functions exports (`exports.X = functions.https.*`) — OR — invokes `db.collection()` / `db.ref()` | Firebase rule set (`firebase-*.md` files) |
| Imports `@trpc/server`, calls `initTRPC.context<>().create()`, or defines `publicProcedure` / `protectedProcedure` | tRPC rule set (`trpc-*.md` files) |
| Imports `drizzle-orm` / `pg`, calls `drizzle()`, defines `pgTable`, uses `db.select()` / `db.insert()` / `sql\`\`` tagged template | Drizzle rule set (`drizzle-*.md` files) |

A single file may match multiple rule sets (e.g., a Next.js route using both Drizzle queries and Firebase Admin). Run every applicable set.

**If the file matches none of the three rule sets**, skip it. Don't generate findings for plain TS/JS that touches none of these libraries.

### 2. Identify the task type

| User said | What they want |
|---|---|
| "Write X" / "Implement Y" | **Write-time**: generate code compliant on first pass. |
| "Review this", "check this", "is this compliant" | **Review-time**: identify violations, surface them as findings with fixes. |
| "Fix this finding the review agent flagged" | **Fix-time**: load the one specific rule file, propose the minimal fix. |

### 3. Pick which rule files to load (progressive disclosure)

**Don't load all 24 files.** Load only the ones that apply.

**Firebase rule files** (`rules/firebase/firebase-*.md`):

| If the code involves... | Load |
|---|---|
| Collection / doc IDs / Cloud Functions exports / config keys | [`firebase-naming.md`](../../rules/firebase/firebase-naming.md) |
| `await` on Firestore / RTDB / Storage; `try`/`catch`; HttpsError; transactions; RTDB listeners | [`firebase-error-handling.md`](../../rules/firebase/firebase-error-handling.md) |
| `console.*` / `functions.logger`; structured logging; sensitive data in logs | [`firebase-logging.md`](../../rules/firebase/firebase-logging.md) |
| JSDoc on exports; comments on compound security rules | [`firebase-documentation.md`](../../rules/firebase/firebase-documentation.md) |
| API keys; `firebase-admin` on client; onCall auth; Firestore rules; user-input validation | [`firebase-security.md`](../../rules/firebase/firebase-security.md) |
| `.get()` queries; `.limit()`; reads in loops; composite indexes; `.offset()` | [`firebase-performance.md`](../../rules/firebase/firebase-performance.md) |
| `initializeApp`; `FieldValue.increment` / `serverTimestamp`; `onSnapshot` unsubscribe; batch size | [`firebase-best-practices.md`](../../rules/firebase/firebase-best-practices.md) |
| Heavy deps in functions; `preferRest`; `setTimeout` / `setInterval`; `/tmp` cleanup | [`firebase-cold-start.md`](../../rules/firebase/firebase-cold-start.md) |
| `maxInstances`; trigger loops; collectionGroup scope | [`firebase-cost-protection.md`](../../rules/firebase/firebase-cost-protection.md) |
| Firestore / Pub/Sub trigger handlers | [`firebase-idempotency.md`](../../rules/firebase/firebase-idempotency.md) |
| App Check on HTTP / callable functions | [`firebase-app-check.md`](../../rules/firebase/firebase-app-check.md) |
| Custom claims; `verifyIdToken` | [`firebase-auth.md`](../../rules/firebase/firebase-auth.md) |
| `storage.rules` files | [`firebase-storage.md`](../../rules/firebase/firebase-storage.md) |

**tRPC rule files** (`rules/firebase/trpc-*.md`):

| If the code involves... | Load |
|---|---|
| public vs protected procedures; role checks; Zod input validation; WebSocket DoS | [`trpc-security.md`](../../rules/firebase/trpc-security.md) |
| TRPCError; try/catch in procedure body; `cause` leakage | [`trpc-error-handling.md`](../../rules/firebase/trpc-error-handling.md) |
| Rate limiting; findMany pagination; superjson transformer | [`trpc-performance.md`](../../rules/firebase/trpc-performance.md) |
| AppRouter type export; typed context | [`trpc-quality.md`](../../rules/firebase/trpc-quality.md) |
| Router logging middleware; adapter `onError` | [`trpc-logging.md`](../../rules/firebase/trpc-logging.md) |

**Drizzle rule files** (`rules/firebase/drizzle-*.md`):

| If the code involves... | Load |
|---|---|
| `sql.raw` / `sql.identifier`; connection strings; DTO mapping | [`drizzle-security.md`](../../rules/firebase/drizzle-security.md) |
| `drizzle()` / `Pool` setup; SSL; max connections | [`drizzle-connection.md`](../../rules/firebase/drizzle-connection.md) |
| Queries in loops; `.limit()`; sequential awaits; index usage | [`drizzle-performance.md`](../../rules/firebase/drizzle-performance.md) |
| `pgTable` field defs — PKs, timestamps, varchar lengths, jsonb shapes | [`drizzle-schema.md`](../../rules/firebase/drizzle-schema.md) |
| DB writes; transactions; dotenv; `drizzle-kit push` | [`drizzle-quality.md`](../../rules/firebase/drizzle-quality.md) |
| Migration SQL — DROP COLUMN, NOT NULL adds | [`drizzle-migration.md`](../../rules/firebase/drizzle-migration.md) |

For a small diff, you'll usually load 2–4 files. For a full module review, lean toward 5–8.

### 4. Apply the rules

Use rules as written. Don't invent new ones; don't broaden a rule beyond its trigger. **Be precise, not exhaustive.**

### 5. Emit findings in plain English

Use this structure (markdown):

```
## Lili Firebase / tRPC / Drizzle standards — review

**Overall:** N issues found (X critical, Y high, Z medium, W low).
**Rule sets reviewed:** Firebase, Drizzle.

### Security — `SEC001` (critical)
**File:** `functions/src/index.js:12`
FIREBASE_API_KEY assigned a literal string in source. Variable matches secrets list — credential leak risk.

**Fix:**
Move to `process.env.FIREBASE_API_KEY` (loaded via Secret Manager):

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) throw new Error('FIREBASE_API_KEY required');

Rotate the leaked value immediately.

### Performance — `DPRF001` (high)
**File:** `server/src/projects.ts:88`
`db.select()` inside a for-loop creates N+1 queries — serial round-trips per row.

**Fix:**
Replace per-row queries with a single `inArray` query:

    const rows = await db.select().from(X).where(inArray(X.id, ids));
    const byId = new Map(rows.map(r => [r.id, r]));
    // then look up `byId.get(id)` inside the loop
```

For "clean" rule sets (no findings), just say so at the end:

```
### Clean
- Firebase Logging: structured context present, no PII leaks.
- tRPC Security: input validation present, role checks present.
```

### 6. Cite rule IDs

Every finding must cite a `rule_id` from the loaded rule file (e.g., `SEC001`, `TSEC003`, `DSEC001`). Source IDs are preserved exactly — never kebab-case them. Engineers grep the rule ID and find the exact rule definition.

### 7. Cross-rule-set dedup

A single line of code can violate rules from two rule sets at once (e.g., a `publicProcedure` calling `db.select().from(users)` without scoping triggers BOTH `TSEC005` (public exposes all rows) and `DPRF002` (no `.limit()`)). Both findings are technically valid but the engineer reading the review sees adjacent near-duplicates.

**Rule:** when two rule sets flag essentially the same issue on the same line, surface ONE primary finding (pick the one with more severe security implications) and reference the other in a single line: *"Also covered by `DPRF002` (no `.limit()` on the query)."* Don't pad the review with redundant fix code — one `**Fix:**` block per line of code, not per rule.

## Hard constraints

- **No PHI / PII / secret values** in output. Describe what you flagged; don't echo it.
- **No code snippets longer than 100 chars** in a finding's main `**Fix:**` text. Multi-line blocks are fine; just don't pack a long expression onto one line.
- **No invented rule IDs.** Only IDs that appear in the loaded rule files.
- **No findings on non-JS/TS files.**
- **No findings on files that match none of the three rule sets** — skip them.

## Severity meanings

| Severity | Meaning |
|---|---|
| `critical` | Security / data-loss / breach / SQL injection / open access. Fix before merge. |
| `high` | Reliability / correctness (unhandled async, N+1, missing role check). Strongly preferred to fix before merge. |
| `medium` | Important but not blocking. Fix soon. |
| `low` | Style / nice-to-have. Fix opportunistically. |

## Engineer ergonomics

If the user asks "**just write the code**", apply the standards while writing and add a one-paragraph end-summary: *"Code follows Lili Firebase standards. Notably: `process.env.X` for credentials (SEC001), `functions.runWith({ maxInstances: 100 })` (CST001), `functions.logger.error(..., { error: e })` in catch blocks (LOG003)."*

If the user asks for a **review**, lead with the findings table.

If the user is **fixing one rule the code-review-agent flagged**, load only that one rule file, propose the minimal fix, don't expand scope.

## Versioning

This skill is versioned as part of the `lili-standards` plugin. Rule content is sourced from the Firebase Development Standards v1.1; when the source changes, open a PR updating the relevant `rules/firebase/*.md` files and bump the plugin version. The corresponding code-review-agent skill in `lili-compliance-skills` also needs updating for consistency.

## What this is NOT

- **Not the code-review-agent.** That lives in `lili-compliance-skills`'s `firebase-code-standards` skill and emits strict JSON FindingSet v2.0. This skill is for engineers; it's plain-English.
- **Not ESLint / Biome.** Mechanical style is handled by the linter; this skill flags semantic violations that linters miss.
- **Not a type-checker.** TypeScript handles type correctness; this skill flags ergonomic / safety patterns.
