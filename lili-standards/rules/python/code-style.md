# Python — Code style and PEP 8

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 7.
**Weight (code-review-agent scoring):** 0.09.
**Load this file when:** writing or reviewing Python style — naming, line length, imports, formatting, function length, complexity.

> **Note:** Most of R37–R41 are caught by `ruff` + `black` in CI. Flag them only when (a) the change visibly violates them in the diff in a way a formatter would fix, AND (b) the project has no automated formatter gate. Don't waste a finding on a trailing-whitespace line that the formatter would auto-fix.

## Rules

### R37 — `cs-naming` (low)

**Triggers:** Names violating PEP 8 conventions: `snake_case` for functions/methods/variables/modules; `PascalCase` for classes; `UPPER_SNAKE_CASE` for module-level constants; `_leading_underscore` for internal. Detection: class definitions named in `camelCase` or `snake_case`; functions in `PascalCase` or `camelCase`; module constants in `lower_case`.

**DO NOT flag:** Conventional Python names that look unusual (`__init__.py`, `__future__`); third-party API conformance (e.g., a function named `setUp` for `unittest.TestCase`); test fixtures named per pytest conventions.

**Fix:** Rename to match PEP 8: classes → `PascalCase`, functions/variables → `snake_case`, constants → `UPPER_SNAKE_CASE`. Consistency reduces cognitive load.

### R38 — `cs-line-length` (low)

**Triggers:** Line exceeds 88 chars (Black default) or 79 chars (strict PEP 8), AND the project's `pyproject.toml` doesn't set a higher limit.

**DO NOT flag:** URLs, long string literals that wouldn't benefit from wrapping, regex patterns; lines that `black` would have wrapped automatically (let the formatter own it).

**Fix:** Wrap to ≤88 chars (Black default). Use implicit line continuation inside brackets/parens; never break with `\\` line continuation.

### R39 — `cs-import-style`

**Severity:** `medium` for multi-import-on-one-line; `low` for misordered groups

**Triggers:** Two patterns:
1. **Multi-import on one line (medium):** `import os, sys` or `import os; import sys`. Per PEP 8, `import os` and `import sys` should be on separate lines. Note: `from foo import a, b, c` is explicitly permitted by PEP 8.
2. **Misordered groups (low):** stdlib / third-party / local imports not in that order, or no blank line between groups.

**DO NOT flag:** `from __future__ import annotations` at the top (it's special); `from foo import a, b, c` (PEP 8 allows multi-name from-imports).

**Fix:** Use one `import X` per line. Group imports: stdlib → third-party → local, with a blank line between groups. `ruff` or `isort` will format this automatically.

### R40 — `cs-not-formatted` (low)

**Triggers:** The diff contains lines that `black` would reformat — visible indicators: inconsistent spacing around operators, trailing comma absence in multi-line collections, inconsistent string quote style.

**DO NOT flag:** Cases where the project explicitly disables `black` (rare); generated code under known-generated paths.

**Fix:** Run `black .` (or `ruff format .`). Configure pre-commit to run automatically. Style debates in PRs are wasted time when a formatter has an opinion.

### R41 — `cs-not-linted` (low)

**Triggers:** The diff contains lint-able issues — unused imports, unused variables, undefined names, redefined names in the same scope — that `ruff` would catch.

**DO NOT flag:** Variables intentionally unused (prefixed `_`); imports needed for side effects (rare; document with a comment if so).

**Fix:** Run `ruff check .`. Configure pre-commit. Most of these are 30-second fixes that a linter catches.

### R42 — `cs-redundant-comment` (low)

**Triggers:** A comment that restates what the code does without explaining why. Examples: `i += 1  # increment i`, `# This function returns the user`. Detection requires LLM judgment; be conservative.

**DO NOT flag:** Section dividers (`# ─── State management ───`), comments that explain a non-obvious reason, comments referring to specific bug numbers or PR discussions.

**Fix:** Remove the comment, or replace it with one explaining WHY the line exists if there's a non-obvious reason. Code says what; comments say why.

### R43 — `cs-long-function` (medium)

**Triggers:** Function/method body exceeds 60 lines (excluding docstring).

**DO NOT flag:** State machines and switch-like functions that are inherently long but follow a clear pattern; functions where each "step" is one line of a documented sequence; auto-generated code.

**Fix:** Extract helpers. A 60-line function usually has 2-3 conceptual phases — pull each into a named function. Aim for ≤30 lines per function as a default.

### R44 — `cs-nested-complexity` (medium)

**Triggers:** A function contains nested control-flow (`if` / `for` / `try`) 4 or more levels deep.

**DO NOT flag:** AST traversal or tree-walking algorithms where depth reflects data shape, not bad design.

**Fix:** Refactor with early returns, guard clauses, or extracted helpers. Cyclomatic complexity > 10 is a strong refactor signal; >15 is a must-fix.
