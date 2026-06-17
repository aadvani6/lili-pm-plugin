---
name: python-standards
description: "LiLi's Python coding standards as an on-demand reference for engineers writing or reviewing Python. Loads only the relevant category file into context, not all 56 rules at once. Use when: writing new Python code (\"follow Lili Python standards\", \"make this Python compliant\"), reviewing your own change before pushing (\"check this against Lili Python standards\", \"is this Python code Lili-compliant\"), or fixing a code-review-agent finding the agent flagged on a PR. Covers 9 categories: error handling, hardcoded constants, type annotations, logging/observability, security, docstrings, code style/PEP 8, code duplication, performance/Pythonic style. Output is plain-English markdown findings with concrete fixes — not the JSON FindingSet that the code-review-agent emits."
---

# Python standards — engineer-facing reference

You are helping a LiLi engineer write or review Python code that follows LiLi's coding standards. The 56 rules are split across 9 category files under `rules/python/*.md` in this plugin's directory — load only what's relevant to the current task.

**Source standard:** Ernest Bonat, "Python Code Development Standards" (May 2026).
**Output style:** plain-English markdown — category-grouped findings + concrete fixes. Not JSON (that's the [`lili-code-review-agent`](https://github.com/lilisolutionsai/lili-compliance-skills) consumer).

## When this skill is invoked, do this

### 1. Identify the task type

| User said | What they want |
|---|---|
| "Write code that does X" / "Implement Y" | **Write-time**: generate code that's compliant on first pass. Pre-load relevant categories before writing. |
| "Review this", "check this", "is this compliant", "find issues" | **Review-time**: read the code, identify violations, surface them as findings with fixes. |
| "Fix this finding the review agent flagged" | **Fix-time**: load the one specific rule file, propose the minimal fix. |

### 2. Pick which category files to load (progressive disclosure)

**Don't load all 9 files.** Load only the ones that apply to what you're working on. Match by what the code is doing:

| If the code involves... | Load this file |
|---|---|
| `try` / `except` / `raise` / `assert` / resource lifecycle (`open`, locks, connections) | [`error-handling.md`](../../rules/python/error-handling.md) |
| String literals that look like credentials, hardcoded URLs, repeated literals, magic numbers | [`hardcoded-constants.md`](../../rules/python/hardcoded-constants.md) |
| Function signatures, return annotations, `Optional`, `*args`/`**kwargs`, dunder methods | [`type-annotations.md`](../../rules/python/type-annotations.md) |
| `print`, `logger`, log handlers, structured logging, diagnostic output | [`logging-observability.md`](../../rules/python/logging-observability.md) |
| `eval`, `exec`, SQL building, `subprocess`, `pickle`, `yaml.load`, `random` for tokens, user-input → filesystem/URL | [`security.md`](../../rules/python/security.md) |
| Module/function/class docstrings, `Args` / `Returns` / `Raises` sections, docstring style | [`docstrings.md`](../../rules/python/docstrings.md) |
| Naming (snake_case / PascalCase), line length, import ordering, long functions, deep nesting | [`code-style.md`](../../rules/python/code-style.md) |
| Repeated blocks across functions / files / within a long function | [`code-duplication.md`](../../rules/python/code-duplication.md) |
| Tight loops, `for i in range(len(...))`, comprehension vs append, generator vs list, manual parallel iteration | [`performance-pythonic.md`](../../rules/python/performance-pythonic.md) |

For a small diff or function, you'll usually load 2–4 files. For a full module review, lean toward 5–6. Skip categories the code doesn't touch — false-positive findings on categories that don't apply are worse than missing edge cases.

### 3. Apply the rules

Each rule file lists rules with: trigger condition, anti-noise ("DO NOT flag"), and a concrete fix. Use them as written. Don't invent new rules; don't broaden a rule beyond its trigger.

**Be precise, not exhaustive.** A short list of high-confidence findings is more useful than a long list of weak ones. Marking everything as a violation devalues the signal.

### 4. Emit findings in plain English

Use this structure (markdown):

```
## Lili Python standards — review

**Overall:** N issues found (X critical, Y high, Z medium, W low).
**Categories reviewed:** Error Handling, Hardcoded Constants, Security.

### Security — `hc-hardcoded-secret` (critical)
**File:** `app/handlers.py:42`
The API key is hardcoded as a string literal. Variable name matches the secrets list.

**Fix:**
Move it to Secret Manager:

    from google.cloud import secretmanager
    client = secretmanager.SecretManagerServiceClient()
    api_key = client.access_secret_version(
        name="projects/<project>/secrets/<name>/versions/latest"
    ).payload.data.decode()

Rotate the leaked value immediately.

### Error Handling — `eh-bare-except` (high)
**File:** `app/handlers.py:67`
The bare `except:` catches everything including `SystemExit` and `KeyboardInterrupt`, hiding real errors.

**Fix:**
Catch the specific exception type:

    try:
        result = json.loads(payload)
    except json.JSONDecodeError as exc:
        logger.error("invalid payload from %s", source, exc_info=True)
        raise InvalidPayloadError(...) from exc
```

For "clean" categories (no findings), just say so at the end:

```
### Clean
- Type Annotations: signatures properly annotated, no `Any` misuse.
- Logging & Observability: structured logging, no PII leaks.
```

### 5. Cite rule IDs

Every finding must cite a `rule_id` from the loaded category file (e.g., `hc-hardcoded-secret`). This is the contract — engineers can grep the rule ID and find the exact rule definition.

**Cite the kebab-case rule ID only.** Each rule appears twice in the source files — once as `R1` (source-standard numbering, internal-only) and once as the kebab-case ID (`eh-bare-except`). The kebab-case form is the stable identifier; engineers grep on that, the code-review-agent dedup keys on that. Don't mix the two in output.

**Every finding gets the same heading format** — no exceptions:

```
### <Category> — `<rule-id>` (<severity>)
**File:** `<path>:<line>`
<one-sentence description>

**Fix:**
<concrete code>
```

This applies to the FIRST finding in the review just as much as the rest. Don't lead with a "rotate the leaked value" prose paragraph that omits the rule-ID heading. Every finding needs `### Category — rule-id (severity)` so engineers can scan + grep consistently.

## Hard constraints

- **No PHI / PII / secret values** in output. If the violation involves a leaked credential, describe the leak — don't echo the credential value. (HIPAA + audit-trail requirement.)
- **No code snippets longer than 100 chars** inside a finding's main `**Fix:**` text. Multi-line code blocks are fine (separated visually); just don't pack a long expression onto one line.
- **No invented rule IDs.** Only use IDs that appear in the loaded category files.
- **No findings on non-Python files.**

## Severity meanings (engineer-facing)

| Severity | Meaning |
|---|---|
| `critical` | Security / data-loss / breach. Fix before merge. |
| `high` | Reliability / correctness. Strongly preferred to fix before merge. |
| `medium` | Important but not blocking. Fix soon. |
| `low` | Style / nice-to-have. Fix opportunistically. |

## Engineer ergonomics

If the user asks "**just write the code**" and isn't explicitly asking for a review, **don't surface unchanged-file findings**. Apply the standards while writing, and at the end add a one-paragraph summary: *"Code follows Lili Python standards. Notably: used `secrets.token_urlsafe` for the auth token (cat: security), `logger.exception(...)` in the catch block (cat: logging), and `pathlib.Path(...).resolve()` for the file path validation (cat: security)."*

If the user asks for a **review**, lead with the findings table.

If the user is **fixing one rule the code-review-agent flagged**, load only that one file, propose the minimal fix that addresses the specific finding, and don't expand scope to other rules.

## Versioning

This skill is versioned as part of the `lili-standards` plugin. Rule content is sourced from Ernest Bonat's standard; when the source changes, open a PR updating the relevant `rules/python/*.md` file and bump the plugin version. The corresponding code-review-agent skill in `lili-compliance-skills` also needs updating for consistency.

## What this is NOT

- **Not the code-review-agent.** That lives in `lili-compliance-skills`'s `python-code-standards` skill and emits strict JSON FindingSet v2.0. This skill is for engineers asking Claude Code; it's plain-English.
- **Not a linter.** `ruff` + `black` handle mechanical style (most of R37–R41); this skill flags style only when the formatter wouldn't auto-fix.
- **Not a type-checker.** `mypy` / `pyright` handle type correctness; this skill flags missing-annotation patterns, not type-mismatch logic.
