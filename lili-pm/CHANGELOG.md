# Changelog — lili-pm plugin

All notable changes to the `lili-pm` Claude Code plugin. This file is the
human-readable record; the authoritative version lives in
`.claude-plugin/plugin.json` and is what Claude Code uses to decide whether to
pull an update. **Every release must bump that version** (see `RELEASE.md`).

The format follows [Keep a Changelog](https://keepachangelog.com/); versions
follow semver (major = breaking tool/skill removal or rename, minor = new
capability, patch = fix).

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
