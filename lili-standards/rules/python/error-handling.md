# Python — Error handling

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 1.
**Weight (code-review-agent scoring):** 0.17 — the heaviest category.
**Load this file when:** writing or reviewing Python code that uses `try`/`except`, `assert`, raises exceptions, or manages resources.

## Rules

### R1 — `eh-bare-except` (high)

**Triggers:** A `try:` block followed by `except:` with no exception class.

**DO NOT flag:** `except Exception:` at the outermost boundary of a CLI handler, web route, or agent tool entry point — that's a documented "safety net" pattern. Verify with surrounding context.

**Fix:** Catch a specific exception type (e.g., `except json.JSONDecodeError as exc:`), log with `logger.error(..., exc_info=True)`, and re-raise as a domain exception or return a structured error.

### R2 — `eh-swallowed-exception` (high)

**Triggers:** An `except` block whose body is only `pass`, `continue`, `return` without logging, or only a comment. Exception is caught and silently discarded.

**DO NOT flag:** When the immediately preceding line in the `except` block contains `logger.` or `log.` followed by `exc_info=True` or `traceback.` — the exception is being logged before suppression.

**Fix:** Log the exception with `logger.error(..., exc_info=True)` before suppressing, or re-raise. Silently swallowing makes failures invisible in production.

### R3 — `eh-broad-try` (medium)

**Triggers:** A `try` block containing more than 3 statements OR wrapping more than ~10 lines of code body. The `try` should be narrow around the line(s) that can actually fail.

**DO NOT flag:** Async functions where the entire body is wrapped intentionally for cancellation handling, or test fixtures.

**Fix:** Narrow the `try` to wrap only the line(s) that can fail. Move setup/teardown that can't raise outside the block.

### R4 — `eh-missing-cleanup` (medium)

**Triggers:** A resource (`open(...)`, `socket(...)`, `threading.Lock()`, DB connection) opened without a `with` block AND without a corresponding `finally:` that closes/releases it.

**DO NOT flag:** Resources stored on `self` in `__init__` that are released in `__del__` or a documented `close()` method on the class.

**Fix:** Wrap the resource acquisition in a `with` block, or add a `finally:` that releases it. File handles, locks, and connections must release deterministically.

### R5 — `eh-assert-control-flow` (high)

**Triggers:** `assert` used for validation of arguments, return values, or any check that has security or correctness implications. Python runs with `-O` strips assertions, so `assert` is unsafe for non-test code.

**DO NOT flag:** `assert` inside `test_*` functions or `tests/` directories — that's the legitimate use case.

**Fix:** Replace `assert <cond>, msg` with `if not <cond>: raise ValueError(msg)` for runtime validation. Reserve `assert` for tests only.

### R6 — `eh-missing-domain-exception` (low)

**Triggers:** A function raises a built-in exception type (`ValueError`, `KeyError`, etc.) for a domain-specific failure that has a stable name in the codebase's context.

**DO NOT flag:** Truly generic validation errors at low-level utility boundaries. Only flag when the file/module clearly has a domain (e.g., config-loading, auth, payment) where a named exception would help callers.

**Fix:** Define a `class InvalidConfigError(ValueError):` (or similar domain exception) and raise that. Callers distinguish handling by exception type, not by parsing error messages.
