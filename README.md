# lili — LiLi Solutions Claude plugin marketplace

LiLi Solutions' internal Claude Code / Cowork plugin catalog.

This repository is a **plugin marketplace**. The marketplace manifest lives at
[`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) and the plugins
it lists live in their own subdirectories.

## Plugins

| Plugin | Path | Description |
|---|---|---|
| `lili-pm` | [`lili-pm/`](lili-pm/) | LiLi project management — tasks, pulses, projects, OKRs, systems, blockers, change requests. Surfaces inbox notifications inline via a background monitor. |

See [`lili-pm/README.md`](lili-pm/README.md) and [`lili-pm/ONBOARDING.md`](lili-pm/ONBOARDING.md)
for setup and usage.

## Adding this marketplace to your organization

An org admin connects this repo under **claude.ai → Settings → Organization → Plugins**
via GitHub sync, then sets the desired access level for `lili-pm`.
