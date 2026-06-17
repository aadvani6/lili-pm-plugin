# Python — Hardcoded constants and strings

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 2.
**Weight (code-review-agent scoring):** 0.16.
**Load this file when:** writing or reviewing code with string/numeric literals, especially credentials, URLs, or values that recur in multiple places.

## Rules

### R7 — `hc-hardcoded-secret` (critical)

**Triggers:** A string literal that looks like a credential AND is assigned to a variable OR passed to a function arg. Detection patterns:

- **Variable-name match:** the variable name contains any of `password`, `passwd`, `pwd`, `secret`, `api_key`, `token`, `auth`, `credential`, `private_key`, `access_key`, `client_secret`, `db_pass`, `database_url`, `connection_string`, `bearer`, `jwt`, `salt` AND the RHS is a string literal of ≥ 8 chars (not from `os.environ`, `os.getenv`, Secret Manager).
- **Pattern match (regardless of variable name):** literal strings matching `sk-[A-Za-z0-9_-]{20,}`, `ghp_[A-Za-z0-9]{36}`, `glpat-[A-Za-z0-9_-]{20}`, `xoxb-[\d-]+`, `AKIA[A-Z0-9]{16}`, `AIza[A-Za-z0-9_-]{35}`, `eyJ[A-Za-z0-9_-]+\.eyJ` (JWT), or PEM block headers `-----BEGIN.*KEY-----`.

**DO NOT flag:** Test fixtures explicitly named `dummy_*`, `fake_*`, `test_*` with obvious-fake values (e.g., `"test-api-key-do-not-use"`). Verify the file is under `tests/` or `fixtures/`.

**Fix:** Replace with `os.environ['VAR_NAME']` (fail loudly if missing) or `os.getenv('VAR_NAME', default)`. Add the secret to your Secret Manager configuration. Rotate any leaked value immediately.

### R8 — `hc-hardcoded-url` (medium)

**Triggers:** URL literal in source code for an internal/environment-specific endpoint: `localhost`, `127.0.0.1`, `*.internal.*`, `*.lilisolutions.*` (when in app code, not docs), GCP regional Cloud Run URLs, hardcoded port numbers paired with hostnames.

**DO NOT flag:** Public well-known URLs (`https://api.openai.com/...`, `https://www.googleapis.com/...`), URLs in docstrings or comments, URLs in test fixtures.

**Fix:** Move to `os.getenv('SERVICE_URL', '<default>')` with a sensible default for local dev. Document the env var in README and your deployment config.

### R9 — `hc-repeated-literal` (medium)

**Triggers:** Same string literal (≥ 5 chars) appearing in 3 or more places in the changed file(s). Suggests it should be a module-level constant.

**DO NOT flag:** Log message templates that differ in interpolation (those are inherently per-call); test-data strings; short common strings (`""`, `"\n"`, `"-"`).

**Fix:** Extract to a module-level UPPER_SNAKE_CASE constant at the top of the file. Reduces typos and centralizes change.

### R10 — `hc-magic-number` (low)

**Triggers:** Integer or float literal used inline in an expression or comparison where its meaning isn't self-evident. Excludes: `0, 1, -1, 2, 10, 100, 1000`, common HTTP status codes (`200, 201, 204, 301, 302, 400, 401, 403, 404, 422, 429, 500, 502, 503`).

**DO NOT flag:** Literals in test assertions, range expressions for obvious iteration, list/dict index access, math constants in scientific code.

**Fix:** Extract to a named constant: `MAX_RETRIES = 5`, `TIMEOUT_SECONDS = 30`. Names communicate intent; raw numbers don't.
