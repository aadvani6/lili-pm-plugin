# lili-standards

LiLi engineering standards as engineer-facing skills. Each skill loads only the relevant rule docs into context on demand, so Claude Code generates compliant code on the **first pass** instead of failing review later.

This is the engineer-facing companion to [`lili-compliance-skills`](https://github.com/lilisolutionsai/lili-compliance-skills) — which encodes the same standards as JSON-output skills for the `lili-code-review-agent`. Both surfaces source rule content from this plugin's `rules/` directory going forward.

## Skills

| Skill | Triggers on | What it covers |
|---|---|---|
| `python-standards` | "make this Python compliant", "follow Lili Python standards", any Python file edit | 9 categories: error handling, hardcoded constants, type annotations, logging/observability, security, docstrings, code style/PEP 8, code duplication, performance/Pythonic style |
| `firebase-standards` | "follow Lili Firebase standards", JS/TS file edit involving Firebase / tRPC / Drizzle | Firebase rule sets (security, app check, auth, performance, idempotency, etc.) + Drizzle (schema, connection, performance, security) + tRPC (security, performance, error handling) |
| `cloud-ops-standards` | "follow Lili cloud-ops standards", Terraform / GCP / infra changes | The 11 standard domains from `lili-cloud-ops/ops/cloud-ops-standards-plan.md`: foundation, IAM/secrets, deployment, monitoring, alerting, backups/DR, HIPAA/HITRUST, cost, incident response, onboarding, enforcement |

## Why progressive disclosure

The existing code-review-agent SKILL.md files are 785 lines (Python) and 1162 lines (Firebase). Loading either into context entirely on every invocation burns a lot of tokens for code that only touches one or two categories.

This plugin splits rules into per-category files under `rules/`. Each `SKILL.md` is a thin entry point (~150 lines) with a topic→file map. When Claude works on, say, a Python function with hardcoded credentials, it loads only `rules/python/security.md` — not the other 8 category files.

## Output format

Plain-English markdown findings + concrete suggestions. Example:

```
## Lili Python standards — review

**Overall: 2 issues found** (1 high, 1 medium)

### Security — `hc-hardcoded-secret` (high)
File: `app/handlers.py:42`
The API key is hardcoded as a string literal.

**Fix**: move it to Secret Manager and read at runtime:
    from google.cloud import secretmanager
    client = secretmanager.SecretManagerServiceClient()
    api_key = client.access_secret_version(...).payload.data.decode()

### Logging — `lo-log-pii` (medium)
File: `app/handlers.py:67`
The log line includes a raw email address — possible PII leak.

**Fix**: use a structured logger with a `user_id` field instead.
```

(Code-review-agent's JSON FindingSet output is unchanged — it lives in `lili-compliance-skills/` and is targeted at the agent's pipeline, not engineers.)

## Repo layout

```
lili-standards/
├── .claude-plugin/plugin.json          plugin manifest
├── README.md                            this file
├── CHANGELOG.md
├── rules/                               single-source rule content
│   ├── python/                          (9 files — one per category)
│   ├── firebase/                        (~22 files — Firebase / Drizzle / tRPC, prefixed)
│   └── cloud-ops/                       (11 files — one per §5.x domain)
└── skills/
    ├── python-standards/SKILL.md        thin entry; references rules/python/*
    ├── firebase-standards/SKILL.md      thin entry; references rules/firebase/*
    └── cloud-ops-standards/SKILL.md     thin entry; references rules/cloud-ops/*
```

## Versioning

The plugin is versioned via `.claude-plugin/plugin.json` (semver). Bumping a skill's rule content means bumping the plugin's PATCH version; adding a new skill bumps MINOR; breaking changes to invocation conventions bump MAJOR.

## Installation

If your team is on the `lili` marketplace already:

```
/plugin add lili-standards
```

Otherwise, add the marketplace first:

```
/plugin marketplace add lilisolutionsai/lili-pm-claude-plugin
/plugin add lili-standards
```

Auto-update is handled by the Claude Code plugin marketplace — `/plugin update` pulls new versions.

## Ownership

Maintainer: cloud-ops lead (currently Ashish — ashish@lilisolutions.ai)
Standards source-of-truth:
- Python — Ernest Bonat's "Python Code Development Standards" (May 2026)
- Firebase — internal "Firebase Development Standards & Best Practices v1.1" (May 2026)
- Cloud-ops — `lili-cloud-ops/ops/cloud-ops-standards-plan.md`

When a source standard changes, open a PR here updating the relevant `rules/<topic>.md` and bump the plugin version in [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json). Also bump the corresponding skill in `lili-compliance-skills` to keep the agent's view aligned.
