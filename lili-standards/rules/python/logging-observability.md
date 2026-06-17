# Python — Logging and observability

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 4.
**Weight (code-review-agent scoring):** 0.11.
**Load this file when:** writing or reviewing code that uses `print`, `logger`, log handlers, or emits diagnostic output.

## Rules

### R17 — `lg-print-in-production`

**Severity:** `medium` (`critical` if the printed value could contain PHI/PII based on variable name — see R24 patterns)

**Triggers:** `print(...)` call anywhere in code outside of a `__main__` block, CLI entry point, or test file.

**DO NOT flag:** `print(...)` inside `if __name__ == '__main__':`, inside `argparse`-driven CLI entry points (typically `def main(): ... print(...) ...`), or under `tests/`.

**Fix:** Replace with `logger.info(...)`, `logger.warning(...)`, or `logger.error(...)` as appropriate. `print()` doesn't appear in production logs unless stdout happens to be captured; explicit logging is the production-correct path.

### R18 — `lg-non-module-logger` (low)

**Triggers:** `logger = logging.getLogger("custom-string")` instead of `logger = logging.getLogger(__name__)` at module top.

**DO NOT flag:** Library code that intentionally namespaces its logger (e.g., `logging.getLogger("myapp.subsystem")` when controlling a tree of loggers).

**Fix:** Use `logger = logging.getLogger(__name__)`. This makes filters and per-module log-level config work correctly without you having to memorize a custom name.

### R19 — `lg-wrong-level` (low)

**Triggers:** Log level choice contradicts message content: `logger.info` on what's clearly a recoverable error, `logger.error` on routine state, `logger.debug` containing critical-path information.

**DO NOT flag:** Borderline calls where reasonable engineers would disagree on level.

**Fix:** Adjust to: DEBUG (diagnostic detail), INFO (normal milestones), WARNING (unexpected but recoverable), ERROR (operation failed), CRITICAL (system-wide failure).

### R20 — `lg-fstring-in-log` (medium)

**Triggers:** `logger.X(f"... {var} ...")` — f-string interpolation in a log call. Formatting happens eagerly even if the log level is filtered out.

**DO NOT flag:** Outside `logging.Logger` calls (regular `f"..."` string usage is fine); structured-logging libraries that take JSON dicts.

**Fix:** Use %-style placeholders: `logger.info('user %s logged in', user_id)`. The logging module defers formatting until the record is actually emitted, saving CPU on filtered-out levels.

### R21 — `lg-no-context` (medium)

**Triggers:** A log message that's just a constant string with no IDs, file paths, counts, durations, or other context. Examples: `logger.error("failed")`, `logger.info("done")`, `logger.warning("skipped")`.

**DO NOT flag:** Lifecycle markers where the surrounding code makes context obvious (`logger.info("startup")` at the top of `main()`).

**Fix:** Add context: `logger.error('failed to fetch user %s: %s', user_id, exc)`. Future-you reading prod logs needs IDs, paths, counts, durations — not just verbs.

### R22 — `lg-missing-exc-info` (medium)

**Triggers:** `logger.error(...)` or `logger.exception(...)` inside an `except` block, but the call does NOT include `exc_info=True`. (Note: `logger.exception()` includes traceback automatically, so it's exempt.)

**DO NOT flag:** `logger.exception(...)` calls — those already carry the traceback by default.

**Fix:** Add `exc_info=True`: `logger.error('...', exc_info=True)`. Or switch to `logger.exception('...')` which adds the traceback automatically.

### R23 — `lg-log-in-tight-loop` (medium)

**Triggers:** A `logger.*` call inside a `for` or `while` loop that could iterate many times (no obvious early break, no small fixed bound).

**DO NOT flag:** `logger.debug(...)` inside loops (debug is fine for diagnostic detail); loops with a hard small bound visible from the surrounding code; loops over a fixed list of < 10 elements.

**Fix:** Accumulate counts inside the loop, then log once at the end: `logger.info('processed %d items, %d errors', succeeded, failed)`. Per-iteration logging floods logs and hurts perf.

### R24 — `lg-log-secret-or-pii` (critical)

**Triggers:** A log message that interpolates a variable whose name matches the R7 secrets list (`token`, `password`, `api_key`, etc.) OR matches PII patterns: `ssn`, `social_security`, `dob`, `date_of_birth`, `mrn`, `medical_record_number`, `patient_name`, `patient_id`, `phone_number`, `email_address`, `address`, `credit_card`, `card_number`.

**DO NOT flag:** Variables named `*_id` for non-PII IDs (e.g., `transaction_id`, `request_id`, `tenant_id`), redacted/hashed values (variable suffix `_redacted`, `_hashed`, `_masked`).

**Fix:** Never log secrets or PII. Sanitize first: `redact(token)` or log only the structural fact ('token present, 32 chars'). For PHI specifically, this is a HIPAA violation if logged unredacted.
