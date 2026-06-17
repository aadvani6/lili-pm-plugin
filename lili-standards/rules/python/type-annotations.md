# Python — Type annotations

**Source:** Ernest Bonat, "Python Code Development Standards" (May 2026), Category 3.
**Weight (code-review-agent scoring):** 0.13.
**Load this file when:** writing or reviewing Python function signatures, class methods, or dataclass definitions.

> **No-double-flag:** Type-hint presence is owned exclusively by THIS category. Do NOT also flag missing type hints in [docstrings.md](docstrings.md), even though the source standard's category name is "Docstrings & Type Hints." Docstrings cover their own content; type hints are here.

## Rules

### R11 — `ta-missing-arg-annotation`

**Severity:** `medium` (`high` if the function is a public API — module-level, no leading underscore, in a file without `_` prefix)

**Triggers:** A function/method signature has one or more arguments without `: Type` annotations.

**DO NOT flag:** `self`, `cls`, `*args`/`**kwargs` (unless they have a non-pass-through usage — see R15), tests' `pytest` fixtures (`tmp_path`, `monkeypatch`, etc., pytest infers).

**Fix:** Annotate every argument with its expected type: `def fn(x: int, name: str) -> ResultType:`. Use `Optional[T]` (or `T | None` on 3.10+) for nullable; never `Any` without justification.

### R12 — `ta-missing-return-annotation`

**Severity:** `medium` (`high` if public API)

**Triggers:** A function/method missing `-> ReturnType` in its signature.

**DO NOT flag:** `__init__`, `__enter__`, `__exit__` — conventional return types may be omitted per most style guides. Property setters with `@prop.setter`.

**Fix:** Add a return type annotation: `-> ReturnType:`. Use `-> None` when nothing is returned (omitting `-> None` is not equivalent to declaring it).

### R13 — `ta-any-type` (low)

**Triggers:** `Any` used as an argument type, return type, or `Dict[str, Any]` / `list[Any]` where the value is genuinely heterogeneous but a `Union[A, B]`, `Protocol`, or generic would be tighter.

**DO NOT flag:** `Any` returned from third-party library calls where the library itself returns `Any`; intentional dynamic-dispatch patterns where any narrower type would be a lie.

**Fix:** Replace `Any` with `Union[X, Y]` (or `X | Y` on 3.10+), a `Protocol`, or a generic `TypeVar`. `Any` disables type checking — use it only when the value is genuinely opaque.

### R14 — `ta-optional-misuse` (medium)

**Triggers:** Parameter has default `= None` but the type annotation is `SomeType` (not `Optional[SomeType]` or `SomeType | None`).

**DO NOT flag:** Defaults that are not `None` (sentinel objects, default lists/dicts via `field(default_factory=...)` in dataclasses).

**Fix:** Use `Optional[SomeType]` (Python <3.10) or `SomeType | None` (Python 3.10+). Callers shouldn't have to infer that `None` is a valid value.

### R15 — `ta-args-kwargs-untyped` (low)

**Triggers:** `*args` or `**kwargs` accepted by a function that uses them for more than pass-through to another function — e.g., iterates over them, indexes them, calls non-pass-through methods on them.

**DO NOT flag:** Pure pass-through (`def fn(*args, **kwargs): return inner(*args, **kwargs)`), decorators, abstract base classes.

**Fix:** Annotate the variadic types: `*args: int` or `**kwargs: str`. Use `*args: Any` only if values are genuinely heterogeneous (and consider whether a list/dict argument is clearer).

### R16 — `ta-dunder-annotation` (low)

**Triggers:** Dunder methods (`__eq__`, `__hash__`, `__len__`, `__iter__`, etc., other than `__init__`/`__enter__`/`__exit__`) without type annotations.

**DO NOT flag:** Project style explicitly exempts dunders (state in README); test class dunders.

**Fix:** Add return type annotation; for `__eq__`, that's `-> bool`; for `__len__`, `-> int`; for `__iter__`, `-> Iterator[T]`.
