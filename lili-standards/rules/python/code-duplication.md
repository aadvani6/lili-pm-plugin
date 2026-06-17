# Python — Code duplication

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 8.
**Weight (code-review-agent scoring):** 0.08.
**Load this file when:** writing or reviewing code that has repeated blocks across functions or files; consolidating helpers; refactoring boilerplate.

> **Be conservative on duplication findings — false positives are easy.** Only flag duplication where the refactor target is obvious (same data flow + same exception handling). Slight syntactic similarity isn't enough.

## Rules

### R45 — `cd-rule-of-three` (medium)

**Triggers:** Same ~5+ line block appearing 3 or more times in the changed file (or across files in the diff). Use AST-shape comparison, not textual — variables can be renamed.

**DO NOT flag:** Two repetitions (per "rule of three" — first time write it, second note it, third refactor); patterns that look similar but operate on different data shapes; framework boilerplate.

**Fix:** Extract a helper function. Pass the per-call variation as parameters. The third repetition is the signal that an abstraction is needed.

### R46 — `cd-structural-duplication` (medium)

**Triggers:** Two functions with the same control structure (same try/except/loop shape) but different variable names. Detection: AST-normalize both functions (variable names → 'VAR', constants → 'CONST') and compare.

**DO NOT flag:** Functions in different modules where the duplication is intentional decoupling (e.g., similar-looking handlers for distinct routes); test functions following a common arrange-act-assert pattern.

**Fix:** Extract a parameterized helper. The shape duplication tells you the underlying operation is the same — give it a name.

### R47 — `cd-long-fn-duplication` (medium)

**Triggers:** A function over 60 lines contains internal repetition — same try/except, validation, transform sequence appearing 2+ times within the same function.

**DO NOT flag:** Functions where the repetition is genuinely independent paths (e.g., different exception handlers for different sub-operations).

**Fix:** Long functions hide internal duplication. Extract the repeating block to a private helper inside the same module.

### R48 — `cd-wrong-scope` (low)

**Triggers:** A helper function is defined as private (`_name`) inside one module but used in another module that imports it. The scope (private to module) doesn't match the actual usage (cross-module).

**DO NOT flag:** Imports of private helpers from within the same package's internal API (some teams treat package-private as fine); tests reaching into module internals.

**Fix:** If used across modules, move to a shared utility module and drop the leading underscore. Scope should match actual usage.
