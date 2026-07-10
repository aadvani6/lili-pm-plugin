# Org rollout — make lili-pm-prod update for everyone, automatically

This closes the "did everyone get my update?" gap. By default Claude Code does
**not** auto-update third-party plugins — engineers must run
`/plugin marketplace update`. [`managed-settings.json`](managed-settings.json)
flips that on org-wide and pins the canonical source so no one can be stuck on a
stale fork.

## What the config does

```json
{
  "extraKnownMarketplaces": {
    "lili": { "source": { "source": "github", "repo": "lilisolutionsai/lili-pm-claude-plugin" }, "autoUpdate": true }
  },
  "enabledPlugins": { "lili-pm-prod@lili": true }
}
```

- **`autoUpdate: true`** — at every Claude Code startup, the marketplace catalog
  is refreshed and any newer plugin version is pulled into the cache. Zero manual
  `/plugin` commands. (After an update, Claude Code prompts to `/reload-plugins`
  to apply it in the current session; otherwise the next session uses it.)
- **`extraKnownMarketplaces.lili` pinned to `lili-pm-claude-plugin`** — the
  canonical repo. In **managed** scope this can't be overridden, so the stale
  `lili-claude-plugins` fork can never shadow it.
- **`enabledPlugins`** — auto-installs/enables `lili-pm-prod@lili` for everyone; no
  per-engineer `/plugin install`. `lili-pm-staging` is intentionally **not** listed
  here — it's opt-in (engineers enable it via `/plugin` only when testing).

## Where to put it

| Scope | Path | Effect |
|---|---|---|
| **Managed (recommended, org-enforced)** | macOS `/Library/Application Support/ClaudeCode/managed-settings.json` · Linux/WSL `/etc/claude-code/managed-settings.json` · Windows `C:\Program Files\ClaudeCode\managed-settings.json` | Deployed via MDM/IT. Immutable — engineers can't drift off it. |
| **Self-serve (until MDM lands)** | each engineer's `~/.claude/settings.json` | Paste the three keys above. Same effect, but not enforced. |

Deploy the managed file via your MDM (Jamf/Intune/etc.). The
[`managed-settings.json`](managed-settings.json) in this repo is the exact
payload — IT can ship it as-is.

## What this does and doesn't guarantee

- ✅ **Plugin-side changes** (skills, tool catalog, the MCP shim) auto-reach every
  engineer at next startup once a release bumps `version` (see [RELEASE.md](lili-pm-prod/RELEASE.md)).
- ✅ **Server-side changes** (tRPC procedures, identity resolution, most behavior)
  already reach everyone instantly — they call the live Cloud Run service, no
  client update involved.
- ⚠️ **Auto-update cuts both ways:** a bad plugin release auto-propagates too.
  Keep the version-bump-per-release discipline, and lean on the fact that most
  logic lives server-side (the plugin is a thin shim).
- ⚠️ Per-engineer prerequisites still apply: enrolled once (idempotent), gcloud
  signed in as their `@lilisolutions.ai` email, and in `lili-pm-eng@`.
