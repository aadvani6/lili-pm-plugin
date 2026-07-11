# Changelog — lili-pm-prod plugin

All notable changes to the `lili-pm-prod` Claude Code plugin. This file is the
human-readable record; the authoritative version lives in
`.claude-plugin/plugin.json` and is what Claude Code uses to decide whether to
pull an update. **Every release must bump that version** (see `RELEASE.md`).

The format follows [Keep a Changelog](https://keepachangelog.com/); versions
follow semver (major = breaking tool/skill removal or rename, minor = new
capability, patch = fix).

## [0.9.2] — 2026-07-10

### Fixed
- **Removed `hooks` from `plugin.json`.** Newer Claude Code (2.1.x) auto-loads the
  standard `hooks/hooks.json`, so an explicit `"hooks": "./hooks/hooks.json"` manifest
  reference now errors with "Duplicate hooks file detected" and the gate hook fails to
  load. The hook still loads automatically from `hooks/hooks.json`.

## [0.9.1] — 2026-07-10

### Added
- **New production plugin.** Split out from the original `lili-pm` plugin (now
  `lili-pm-staging`). Points at the production MCP server
  (`lili-pm-mcp-server-398875279074…/v2/mcp`); the `.mcp.json` server key is
  `lili-pm-prod` (tools surface as `mcp__lili-pm-prod__…`). The background inbox
  monitor (`bin/poll-inbox.mjs`) targets the `lili-pm-prod` backend and impersonates
  `pm-notifications@lili-pm-prod`.
- **Auto-enabled org-wide** via `managed-settings.json` (`lili-pm-prod@lili`), so
  engineers run against production by default. Use `lili-pm-staging` only for testing.
- Skills/hooks are identical to `lili-pm-staging`; this is a thin shim over the hosted
  MCP server. History before the split is recorded under `lili-pm@*` tags and the
  `lili-pm-staging` changelog.

## [0.9.0] — 2026-07-09

### Added
- **9 end-user routine skills** — the cadence-ceremony layer that composes the
  domain skills into guided rituals (mirroring the existing `morning-pulse` /
  `weekly-plan` shape). Sourced from the canonical routine specs in
  `lili-pm-spec/annex/routines/*.md` (which already use `pm-*` tools — no
  translation needed): `monday-commitment`, `friday-celebration`,
  `accountability-meeting`, `okr-health-check`, `monthly-review`, `quarterly-okrs`,
  `quarterly-summit`, `quarterly-retro`, `block-busting-swarm`.
  - Skipped as already covered: morning check-in (`morning-pulse`), evening
    check-out (`evening-checkout`), weekly planning (`weekly-plan`).
  - Excluded: the 13th-Week Reset (platform/agent-governance, not an end-user
    ritual).
  - The plugin now ships 30 skills (6 original + 15 domain + 9 routine). As with
    any skill change, the marketplace caches skills at sync time — **re-sync the
    plugin in the admin console** after this lands so the full list propagates to
    claude.ai.

## [0.8.0] — 2026-07-09

### Added
- **15 end-user-facing domain skills**, so claude.ai / Cowork org members get the
  full LiLi PM domain as context (not just the 6 workflow rituals). Rewritten from
  the `lili-pm-spec` domain skills into plain end-user language (engineering
  internals — RLS, tRPC routers, DB triggers, append-only tables — stripped):
  `tasks`, `okrs`, `projects`, `blockers`, `systems`, `kpis`, `change-requests`,
  `stakeholders`, `reports`, `project-support`, `team-members`, `alignment`,
  `quick-capture`, `notification-settings`, `integrations`.
  - Skipped as already covered: `lili-pm` (hub), pulse (`morning-pulse` +
    `evening-checkout`), planning (`weekly-plan`).
  - As with any skill/catalog change, the marketplace caches skills at sync time —
    **re-sync the plugin in the admin console** after this lands so the full skill
    list propagates to claude.ai.

## [0.7.1] — 2026-07-04

### Fixed
- **Gate matcher missed the UUID-connector tool names.** The 0.7.0 PreToolUse gate
  only matched `mcp__lili-pm__.*` — the form used when the plugin's own MCP server is
  installed under the name `lili-pm`. But when the PM service is wired as a connector
  (e.g. the Claude desktop app), the tools surface as `mcp__<uuid>__pm_agents_whoami`,
  which never matched, so the gate never ran and PM tools stayed callable outside a
  lili-pm session. Added a second, server-id-agnostic matcher (`mcp__.+__pm[-_].+`) that
  catches PM tools by their `pm_`/`pm-` name prefix regardless of the MCP server id. The
  gate script now re-checks the tool name (`isLiliPmToolName`) so the broader matcher can
  never block an unrelated tool that merely starts with `pm_`. (Confirmed via Claude Code
  docs that PreToolUse hooks *do* run under `--allow-dangerously-skip-permissions` and
  *are* loaded via `--plugin-dir`, so the matcher was the sole gap.)

## [0.7.0] — 2026-07-03

### Added
- **PM tools gated behind a lili-pm skill (PreToolUse hook).** The `mcp__lili-pm__*`
  tools call a live, audit-logged multi-tenant PM service — they should never fire
  from an ordinary coding conversation where the model has no PM operating context.
  A new PreToolUse hook (`hooks/hooks.json` → `hooks/gate.mjs`) intercepts every
  `mcp__lili-pm__*` call and **denies** it unless a lili-pm skill was invoked earlier
  in the session (`/lili-pm`, or a ritual/setup skill: `morning-pulse`,
  `evening-checkout`, `check-inbox`, `weekly-plan`, `business-setup`). It detects the
  invocation by scanning the session transcript for a `Skill` tool_use (or a
  `<command-name>` marker) targeting one of those skills. The gate **fails open** on
  any transcript read/parse error so a schema change can never brick legitimate
  sessions. Zero runtime deps (Node built-ins), consistent with `bin/mcp-server.mjs`.

  **Caveat:** hooks are a Claude Code (CLI/desktop) feature. The claude.ai cloud app
  does not run plugin hooks, so this enforcement applies to Claude Code clients only;
  there it is defense-in-depth on top of the `SKILL.md` "invoke first" convention.

## [0.6.2] — 2026-06-19

### Fixed
- **Skill visibility.** Every skill's `SKILL.md` frontmatter was missing the required
  `name:` field (only `description:` was present), so skills did not register reliably
  as `/lili-pm:<name>` commands — the cloud app showed only a subset. Added explicit
  `name:` to all six skills (`business-setup`, `check-inbox`, `evening-checkout`,
  `lili-pm`, `morning-pulse`, `weekly-plan`). As with the tool catalog, the marketplace
  caches skills at sync time — **re-sync the plugin in the admin console** after this
  lands so the full skill list propagates.

## [0.6.1] — 2026-06-18

### Fixed
- **Cloud-app tool-name rejection + stale-catalog cache.** The Claude *cloud app*
  (claude.ai) validates each tool name against `^[a-zA-Z0-9_-]{1,64}$` — which forbids
  the dots in our `pm-x.y` names — and rejected the whole catalog with
  `FrontendRemoteMcpToolDefinition.name` errors (Claude Code / desktop sanitized the
  dots client-side, so they were unaffected). The server now advertises dot-free tool
  names (e.g. `pm_task_reader_list_tasks`). Because the marketplace **caches a plugin's
  tool catalog at sync time**, this version bump is required to force a re-ingest of the
  corrected names — a server-only fix is invisible to already-synced installs. The
  connector URL also moves to `…/v2/mcp` (same server, new path) as a guaranteed
  cache-bust so no install can fall back on the old cached catalog. Re-sync the plugin
  in the admin console after this lands.

## [0.6.0] — 2026-06-16

### Changed
- **Zero-config connector OAuth.** The MCP server now supports **Dynamic Client
  Registration**, so connectors self-register — no pre-set OAuth Client ID needed.
  `.mcp.json` drops the `oauth` block; it's just `{type, url}`. Fixes the desktop-app
  error "Automatic client registration isn't supported by the MCP server." First-time
  setup is now simply: update the plugin → run `/mcp` (or click Connect) → Google
  sign-in. Works on the Claude desktop app and the CLI. Server issues **public PKCE
  clients** (no secret disclosed).

## [0.5.0] — 2026-06-12

### Changed
- **gcloud-free auth.** The plugin's MCP server is now the hosted **OAuth** server
  (`lili-pm-mcp-server`, HTTP transport) instead of the local stdio server that
  required `gcloud auth login` + service-account impersonation. Auth is now a
  one-time browser Google sign-in via `/mcp` → Authenticate (the server mints the
  per-skill SA tokens server-side). **No more gcloud, no more reauth lapses.**
  Same `pm-*` tool catalog (derived from the same tRPC router), so all skills are
  unchanged. First-time setup: update the plugin, then run `/mcp` and authenticate.

## [0.4.0] — 2026-06-06

### Added
- **`business-setup` skill** — guided OWNER onboarding (distinct from engineer
  plugin install): register business systems → create projects → add people →
  assign roles, with optional OKRs and the offboarding pair for departures. Per
  the 2026-06-06 sync (onboarding scope expanded to full business setup).
- **Setup write-tools** exposed for it: `pm-projects.create_project`,
  `pm-okr.create_objective`, `pm-okr.create_kr` (each with a real input schema),
  and `pm-systems.register_system` now advertises its full input shape.

## [0.3.1] — 2026-06-06

### Fixed
- **"invalid type" errors when calling tools** (e.g. `pm-notifications.mark_read`).
  `tools/list` advertised a permissive `additionalProperties` schema for every
  tool, so the host LLM guessed the input shape and sent wrong types (a bare
  string where `{ ids: string[] }` was required) → the tRPC procedure rejected it
  with a Zod invalid-type error before running. Tools can now carry a real
  `input` JSON schema; added accurate ones for `mark_read`, `transition_status`,
  and `assign_task`. (The hosted OAuth MCP server already advertises full schemas
  derived from the procedures, so it never had this class of bug.)

## [0.3.0] — 2026-06-04

### Changed
- **`principal.json` is now optional — identity is derived from your gcloud account.**
  If no principal file/env is configured, the plugin sends `{ email, tenant_id }`
  (email from `gcloud config get-value account`, tenant from `LILIPM_TENANT`) and
  the server resolves your `agent_id` by email within the tenant, under RLS. So the
  common path is: `gcloud auth login` → install → it works. No hand-written file,
  no UUIDs, no UTF-16 trap. A `principal.json` / `LILIPM_PRINCIPAL` still wins when
  present (different account, explicit tenant/role for admin ops).
  - More secure than the old file: an engineer can no longer hand-assert
    `agent_id`/`role` — the server resolves them from the agent row.

> **Requires the matching server change** (in-tenant email→agent resolution) to be
> deployed first. Flagged for Ashish review — it changes the auth-resolution path,
> though it needs no new DB privileges (resolution runs under the caller's
> tenant-scoped RLS, not a SECURITY DEFINER bypass).

## [0.2.1] — 2026-06-04

### Fixed
- **Onboarding identity failures are now self-explaining.** `whoami` (and every
  tool) used to fail with a bare `ENOENT … principal.json`. Principal loading is
  factored into `bin/principal.mjs` (shared by the MCP server + inbox monitor) and now:
  - returns a clear, copy-pasteable setup message instead of a raw ENOENT;
  - decodes UTF-16 / BOM, so a `principal.json` saved by PowerShell's default
    `Set-Content`/Notepad parses instead of silently failing as "not configured";
  - falls back to Claude Code's managed data dir (`~/.claude/plugins/data/lili-pm-lili/`),
    which survives "delete cache + reinstall";
  - honors a `LILIPM_PRINCIPAL` env override (inline JSON or a file path) as an escape hatch.

## [0.2.0] — 2026-06-04

### Fixed
- **Plugin updates now propagate.** `plugin.json` had been frozen at `0.1.0`
  through every change below, so installed clients believed they were current
  and Claude Code never re-pulled the plugin — new tools (`pm-agents.*`,
  `whoami`) and skill edits never reached users' machines. The version is now
  bumped on every release, and `bin/mcp-server.mjs` reads its `serverInfo.version`
  from `plugin.json` at startup so the manifest and the server can no longer drift.
- Onboarding now points every reader at the single canonical marketplace
  (`lilisolutionsai/lili-pm-claude-plugin`). `lili-pm-app`'s README previously
  pointed at the older `lili-claude-plugins` catalog, which is why some engineers
  saw an out-of-date tool list and only the original skills.

### Added
- `lili-pm` framework-context skill — invoked at the start of a session so the
  agent understands the LiLi PM domain (entities, identity model, tool map)
  before using any `pm-*` tool, instead of treating the session as a coding task.
- Routine skills (`morning-pulse`, `evening-checkout`, `weekly-plan`,
  `check-inbox`) now load real context (identity, today's tasks, open blockers,
  prior pulse, inbox) before capturing input, rather than only recording
  top-of-mind priorities.

## [0.1.4] — 2026-06-03 *(shipped without a manifest bump — see 0.2.0)*
- Added `pm-agents.list_agents`, `pm-agents.offboard_agent`.

## [0.1.3] — 2026-06-01 *(shipped without a manifest bump)*
- Every tool response is prefixed with the caller's identity so the host LLM
  can't infer identity from tenant-wide query output.

## [0.1.2] *(shipped without a manifest bump)*
- Added `pm-agents.whoami`, `pm-systems.*`, and agent-admin operations.

## [0.1.1] *(shipped without a manifest bump)*
- Cross-platform `gcloud` invocation (Windows `gcloud.cmd`).

## [0.1.0]
- Initial release: 4 ritual skills + namespaced `pm-*` MCP tool catalog +
  background inbox monitor.
