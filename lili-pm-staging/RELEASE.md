# Releasing the lili-pm-staging plugin

Claude Code decides whether to re-pull an installed plugin by comparing the
`version` in `.claude-plugin/plugin.json` against the copy it has cached. **If
the version doesn't change, no client updates** — this is exactly the bug that
left engineers on a stale tool list (see `CHANGELOG.md` 0.2.0). Treat the
version bump as the release, not an afterthought.

## Steps (every change that reaches users)

1. Make your code/skill/catalog change.
2. **Bump `version` in `.claude-plugin/plugin.json`** (semver: major = removed/renamed
   tool or skill, minor = new capability, patch = fix). `bin/mcp-server.mjs`
   reads this value at startup, so you do **not** edit a version anywhere else.
3. Add a dated section to `CHANGELOG.md`.
4. Commit, then tag: `git tag lili-pm-staging@<version> && git push origin main --tags`.
5. Users pick up the change with `/plugin update lili-pm-staging` (or on next
   auto-update). Tell them to run `/reload-plugins` if a skill list looks stale.

## Canonical source

The single canonical marketplace is **`lilisolutionsai/lili-pm-claude-plugin`**
(this repo). The older `lilisolutionsai/lili-claude-plugins` catalog is
deprecated for lili-pm and must not receive lili-pm releases — shipping to both
is what produced divergent tool lists across machines.

## Pre-publish check

- `node --check bin/mcp-server.mjs` parses.
- `serverInfo.version` reported by the server matches `plugin.json` (it now reads
  from the manifest, so this is automatic — just confirm the manifest is right).
