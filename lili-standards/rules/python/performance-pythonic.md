# Python — Performance and Pythonic style

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 9.
**Weight (code-review-agent scoring):** 0.07.
**Load this file when:** writing or reviewing tight loops, collection building, generator vs list choices, manual parallel iteration, or claims of optimization.

> **Be conservative.** Performance findings trigger debates. Only flag genuine improvements, not personal preferences. If the code works and is readable, defer a comprehension suggestion to a follow-up PR.

## Rules

### R49 — `pp-comprehension-opportunity` (low)

**Triggers:** A pattern of `x = []` followed by `for item in iter: x.append(expr)` where the body is a single expression. Equivalent comprehension is clearer.

**DO NOT flag:** Loops with multiple statements in the body, side effects beyond appending, conditional appending that's clearer as a loop than a filtered comprehension.

**Fix:** Use a list comprehension: `x = [expr for item in iter]`. For filtering: `[expr for item in iter if cond]`. Comprehensions are usually faster and clearer than append loops.

### R50 — `pp-membership-set` (medium)

**Triggers:** Two patterns:
1. `if item in some_list:` inside another `for` loop creates O(n²). Convert to set lookup.
2. `if key in some_dict.keys():` — drop `.keys()`, dict membership is direct (`in some_dict`).

**DO NOT flag:** `list` membership tests outside loops (one-shot O(n) is fine); membership tests on small lists (≤ 5 elements).

**Fix:** Build a set once outside the loop: `allowed = {u.id for u in users}`, then check `if x in allowed`. For dicts, drop `.keys()`: `if key in d:`.

### R51 — `pp-generator-opportunity` (low)

**Triggers:** A large list comprehension followed immediately by reduction (sum, any, all, max, min, join) — uses a generator expression instead to avoid materializing the intermediate list.

**DO NOT flag:** Cases where the intermediate list is reused; small lists where materialization is cheap.

**Fix:** Use a generator: `sum(x.size for x in items)` instead of `sum([x.size for x in items])`. For large collections, this avoids materializing the intermediate list.

### R52 — `pp-missing-context-manager` (high)

**Triggers:** `open(...)` not used as a context manager. Specifically: `f = open(...)` without a `with` block. (See also R4 in [error-handling.md](error-handling.md) — this is a more specific instance of resource cleanup.)

**DO NOT flag:** Module-level singletons where the file is intentionally kept open (rare; should be documented); pre-existing pattern that the diff doesn't change.

**Fix:** Use `with open(path) as f:`. The context manager guarantees the file closes even on exception. Module-level `open()` for the duration of the process is rarely correct.

### R53 — `pp-range-len` (low)

**Triggers:** `for i in range(len(items)):` followed by `items[i]` indexing in the body. Use `enumerate` or direct iteration.

**DO NOT flag:** Loops where `i` is genuinely needed standalone (not just for indexing) AND `enumerate` would be awkward.

**Fix:** Use `for i, item in enumerate(items):` when you need both index and value, or `for item in items:` when you only need the value.

### R54 — `pp-zip` (low)

**Triggers:** Manual parallel iteration: `for i in range(len(a)): use a[i] and b[i]`. Use `zip(a, b)`.

**DO NOT flag:** Cases where lengths intentionally differ — use `itertools.zip_longest` is the right suggestion instead.

**Fix:** Use `for x, y in zip(a, b):` for same-length parallel iteration. For lengths that may differ, use `itertools.zip_longest(a, b, fillvalue=...)`.

### R55 — `pp-loop-attribute-lookup` (low)

**Triggers:** Tight inner loop repeatedly accessing the same attribute (`obj.method()` or `obj.attr`) when it could be bound to a local once.

**DO NOT flag:** Loops where the cost is dominated by the body (the savings would be < 1% of total time); cases where readability suffers.

**Fix:** Bind the attribute to a local before the loop: `append = results.append; for x in items: append(x)`. Useful only in very tight loops where attribute lookup is a measurable fraction of runtime.

### R56 — `pp-unmeasured-optimization` (low)

**Triggers:** A comment claims an optimization (`# optimized`, `# faster than X`, `# performance critical`) without a profiling note or benchmark reference. Premature optimization without measurement.

**DO NOT flag:** Comments that DO cite profiling data, benchmark links, or a specific performance constraint (e.g., "must complete in <100ms per call").

**Fix:** Either profile to confirm the optimization is meaningful and note the measurement in the comment, or remove the claim. Unmeasured 'optimization' is mostly cargo cult.
