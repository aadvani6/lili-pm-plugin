# Drizzle — Schema

**Source standard §14.4.**
**Load when:** writing or reviewing `pgTable` / `mysqlTable` / `sqliteTable` schema definitions.

## Rules

### `DSCH001` — serial() PK — use identity (2025 standard) (low)

**Triggers:** A `pgTable` schema field using `serial('id').primaryKey()`.

**DO NOT flag:** `integer('id').primaryKey().generatedAlwaysAsIdentity()`. `uuid('id').primaryKey().defaultRandom()`. `bigserial(...)`.

**Fix:** Use `integer('id').primaryKey().generatedAlwaysAsIdentity()` (Postgres 10+ standard). `serial` is legacy; `IDENTITY` is the SQL-standard form with better metadata and safer column reuse.

### `DSCH002` — Timestamp without .notNull().defaultNow() (medium)

**Triggers:** A `pgTable` schema field with name `createdAt`, `updatedAt`, `created_at`, `updated_at` declared as `timestamp(...)` WITHOUT `.notNull().defaultNow()`.

**DO NOT flag:** Fields with `.notNull().defaultNow()`. Audit-style timestamps explicitly nullable (document with a `// nullable: ...` comment).

**Fix:** Add defaults: `createdAt: timestamp('created_at').notNull().defaultNow()`. Without them, every insert must explicitly set the field — forgotten inserts emit NULLs that break time-based queries.

### `DSCH003` — Email/URL column without constraints (medium)

**Triggers:** A `pgTable` field with name containing `email`, `Email`, `url`, `Url` declared as `varchar` / `text` WITHOUT `.notNull().unique()`.

**DO NOT flag:** Fields with `.notNull().unique()`. Fields explicitly marked as nullable (`// nullable: ...` comment) for legitimate reasons (e.g., optional secondary email).

**Fix:** Add constraints: `email: varchar('email', { length: 320 }).notNull().unique()`.

### `DSCH004` — varchar() without length (medium)

**Triggers:** A `pgTable` field declared as `varchar('name')` WITHOUT a `{ length: N }` second argument.

**DO NOT flag:** Fields with `{ length: N }`.

**Fix:** Always specify length: `varchar('name', { length: 255 })`. Without it, Postgres defaults to `varchar` (unlimited) which has performance and storage implications.

### `DSCH005` — jsonb column undocumented (low)

**Triggers:** A `pgTable` field declared as `jsonb(...)` without a `//` comment above the field explaining the expected JSON shape.

**DO NOT flag:** Fields with a documented shape (`// { firstName: string; ... }`). Generic `metadata` fields where the schema is intentionally open.

**Fix:** Add a `//` comment describing the expected shape: `// { kind: 'shipping' | 'billing'; line1: string; ... }`. Validate inserts with Zod. Undocumented jsonb is a black box.
