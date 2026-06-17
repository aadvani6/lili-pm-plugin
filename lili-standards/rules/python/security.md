# Python — Security

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 5.
**Weight (code-review-agent scoring):** 0.10.
**Load this file when:** writing or reviewing code that uses `eval`, builds SQL, calls subprocess, deserializes data, generates tokens, or accepts external input into filesystem/URL/redirect paths.

> **No-double-flag:** Hardcoded credentials are flagged in [hardcoded-constants.md](hardcoded-constants.md) (Rule R7), NOT here. This file covers attack-vector code patterns (eval, SQL, shell, deserialization, randomness).

## Rules

### R25 — `sec-eval-exec` (critical)

**Triggers:** `eval(...)`, `exec(...)`, `compile(...)` called on any value not 100% controlled (anything that came from user input, file content, network response, env var, function arg).

**DO NOT flag:** `eval(...)` on a literal string at module load (rare); `compile(...)` of a known-constant template.

**Fix:** Replace with `ast.literal_eval(...)` for safe parsing of Python literals (strings, numbers, tuples, lists, dicts, booleans, None). For anything beyond literals, design a structured parser — never `eval` untrusted input.

### R26 — `sec-sql-injection` (critical)

**Triggers:** SQL statement built via f-string, `.format()`, `%` formatting, or `+` concatenation that includes a variable. Detection: a string literal containing SQL keywords (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `WHERE`, `FROM`) is passed to `.execute(...)`, `.query(...)`, `.executemany(...)` AND has interpolation.

**DO NOT flag:** Parameterized queries (`.execute("SELECT * FROM t WHERE id = %s", (id,))`); query-builder libraries (SQLAlchemy, Django ORM) which parameterize automatically.

**Fix:** Use parameterized queries: `cursor.execute('SELECT * FROM users WHERE email = %s', (email,))`. Never interpolate values into SQL strings — every database driver supports parameter binding.

### R27 — `sec-shell-true` (critical)

**Triggers:** `subprocess.run(...)`, `subprocess.Popen(...)`, `subprocess.call(...)`, or `os.system(...)` called with `shell=True` AND any argument is or contains a variable from user input, function arg, env, or file.

**DO NOT flag:** `shell=True` with a completely constant command string (rare but legitimate for fixed pipelines); `os.system("uname -a")` and similar with no interpolation.

**Fix:** Pass the command as a list of arguments without `shell=True`: `subprocess.run(['rm', '-rf', user_dir], check=True)`. Still validate `user_dir` against path traversal.

### R28 — `sec-yaml-unsafe-load` (critical)

**Triggers:** `yaml.load(stream)` or `yaml.load(stream, Loader=yaml.Loader)` without `Loader=yaml.SafeLoader` or `yaml.FullLoader`. The default loader can instantiate arbitrary Python objects.

**DO NOT flag:** `yaml.safe_load(...)` (already safe); `yaml.load(..., Loader=yaml.SafeLoader)` (explicitly safe).

**Fix:** Replace with `yaml.safe_load(stream)`. The default loader executes arbitrary Python during deserialization — never use it on untrusted input.

### R29 — `sec-pickle-untrusted` (critical)

**Triggers:** `pickle.loads(...)` or `pickle.load(f)` on data that came from network, file under user control, Redis, database row, or any external source. Unpickling executes arbitrary code.

**DO NOT flag:** `pickle` within `joblib`/sklearn where the artifact is generated in-process and never crosses a trust boundary; tests' pickle round-trip checks.

**Fix:** Use JSON, msgpack, or protobuf for cross-trust-boundary serialization. Pickle is unsafe on any input from outside the trust boundary.

### R30 — `sec-unvalidated-input` (high)

**Triggers:** External input (function arg from request handler, file content, env var) used directly in: `os.path.join(...)`, `open(...)`, URL construction, redirect targets, SQL query builders. No path-normalization or allowlist check visible.

**DO NOT flag:** Inputs that pass through obvious validation (`if not value.isalnum(): raise`, `pathlib.Path(...).resolve().is_relative_to(BASE)`).

**Fix:** Validate before use: for paths, `os.path.realpath(p).startswith(BASE_DIR)` to prevent traversal; for URLs, parse + allowlist hosts; for IDs, regex/isalnum check. Never trust the caller's input.

### R31 — `sec-non-crypto-random` (critical)

**Triggers:** `random.choice(...)`, `random.randint(...)`, `random.random()`, `random.sample(...)` used to generate a token, password, session ID, password-reset code, API key, or any value used for authentication / authorization.

**DO NOT flag:** `random` for non-security uses (test data shuffling, jitter, A/B selection, simulation).

**Fix:** Use the `secrets` module for cryptographic randomness: `secrets.token_urlsafe(32)`, `secrets.token_hex(16)`, `secrets.choice(...)`. The `random` module is a Mersenne Twister — predictable and unsafe for tokens.
