# lili — LiLi Solutions Claude plugin marketplace

LiLi Solutions' internal Claude Code / Cowork plugin catalog.

This repository is a **plugin marketplace**. The marketplace manifest lives at
[`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) and the plugins
it lists live in their own subdirectories.

## Plugins

| Plugin | Path | Description |
|---|---|---|
| `lili-pm-prod` | [`lili-pm-prod/`](lili-pm-prod/) | **LiLi PM (Production)** — tasks, pulses, projects, OKRs, systems, blockers, change requests. Points at the `lili-pm-prod` backend. Auto-enabled org-wide; the default. Surfaces inbox notifications inline via a background monitor. |
| `lili-pm-staging` | [`lili-pm-staging/`](lili-pm-staging/) | **LiLi PM (Staging)** — identical tools/skills, pointed at the `lili-pm-staging` backend (synthetic data). Opt-in, for testing only. |

`lili-pm-prod` and `lili-pm-staging` differ only in which MCP backend they call.
Run **production by default**; enable staging only when testing, and disable prod
for that session so exactly one backend is live (see
[`lili-pm-staging/README.md`](lili-pm-staging/README.md)).

See [`lili-pm-prod/README.md`](lili-pm-prod/README.md) and
[`lili-pm-prod/ONBOARDING.md`](lili-pm-prod/ONBOARDING.md) for setup and usage.

## Adding this marketplace to your organization

An org admin connects this repo under **claude.ai → Settings → Organization → Plugins**
via GitHub sync, then sets the desired access level for `lili-pm-prod` (and
`lili-pm-staging` if engineers should be able to opt into staging).
