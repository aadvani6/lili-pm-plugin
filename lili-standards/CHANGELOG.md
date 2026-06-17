# Changelog

All notable changes to the `lili-standards` plugin will be documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/).

## [0.1.0] — 2026-06-17

Initial release.

### Added
- `python-standards` skill — 9 categories, ~56 rules, sourced from Ernest Bonat's "Python Code Development Standards" (May 2026).
- `firebase-standards` skill — Firebase / Drizzle / tRPC rule sets, sourced from internal "Firebase Development Standards & Best Practices v1.1" (May 2026).
- `cloud-ops-standards` skill — 11 standard domains, sourced from `lili-cloud-ops/ops/cloud-ops-standards-plan.md`.
- Plugin scaffolding: `plugin.json`, marketplace entry in `lili-pm-claude-plugin`'s `lili` marketplace, README, CHANGELOG.
- Progressive-disclosure structure: each skill is a thin (~150 line) `SKILL.md` that references per-topic files under `rules/<surface>/<topic>.md`. Claude loads only the rule files relevant to the current code rather than the full rule set.

### Notes
- Rule content extracted verbatim from `lili-compliance-skills`'s Python + Firebase skills, and from `lili-cloud-ops/ops/cloud-ops-standards-plan.md` for cloud-ops. No semantic changes to rule definitions in v0.1.0.
- The existing `lili-compliance-skills` skills (used by `lili-code-review-agent`) remain unchanged. A follow-up v0.2 will refactor them to read rule content from this plugin's `rules/` directory so there's one source of truth across both audiences.
- Agent-ops standards skill intentionally deferred — pending Marcelo + Josh design discussion after Josh finishes his current work.
