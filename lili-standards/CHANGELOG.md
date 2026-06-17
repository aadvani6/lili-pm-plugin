# Changelog

All notable changes to the `lili-standards` plugin will be documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/).

## [0.1.3] — 2026-06-17

The v0.1.2 inline-comment fix didn't take in CLI live testing — model still produced `# §5.X — <description>` comments throughout generated Terraform. Two instructions in the SKILL.md were competing (cite §-numbers vs no inline §-comments in code) and the older / earlier one won.

### Changed
- `cloud-ops-standards` SKILL.md — moved the no-inline-§-citations rule to the TOP of the file as a labeled "ABSOLUTE RULE — read this first" section, before the routing/task-identification logic. Restated as a hard rule (not preference) with ✗/✓ examples and an explicit pre-emit self-check step ("scan your generated HCL output. If any line contains `# §` you are violating this rule"). Removed the weaker / later restatement that wasn't winning the conflict.

No rule content changed. Same 56 + 85 + 11 rules / sections.

## [0.1.2] — 2026-06-17

CLI live-test pass on all 6 patterns. Two polish fixes for output cleanliness.

### Changed
- `python-standards` SKILL.md — every finding now MUST use the same `### Category — `rule-id` (severity)` heading, including the first finding. CLI test showed the hardcoded-secret finding was leading with a prose paragraph + fix-code, no rule-ID heading, while subsequent findings had the heading. Inconsistency hurt grep-ability. Single template now applies uniformly.
- `cloud-ops-standards` SKILL.md — when generating code (Terraform, HCL, YAML), do NOT inline `# §5.X — <rule citation>` comments throughout the file. Litters production code with audit-trail noise. §-citations belong in the closing summary; inline comments belong only when they state the non-obvious WHY in plain language (not the rule number). One terse file-header `# Compliance: §X + §Y` comment per `.tf` file is allowed. This rule scopes specifically to write-time generation; review-time findings still use `### §5.X — ...` headings (those are review structure, not code comments).

No rule content changed. Same 56 + 85 + 11 rules / sections.

## [0.1.1] — 2026-06-17

Dry-run testing pass — guidance clarifications, no rule changes.

### Changed
- `python-standards` SKILL.md — explicit instruction to cite the kebab-case rule ID only (each Python rule appears twice in the source files: `R1` source-numbering AND `eh-bare-except` kebab-case; dry-run produced mixed output).
- `firebase-standards` SKILL.md — added cross-rule-set dedup guidance. When a single line of code violates rules from two rule sets at once (e.g., `TSEC005` + `DPRF002` on the same `db.select()`), surface ONE primary finding with a single-line reference to the other rule, not two near-duplicate findings.
- `cloud-ops-standards` SKILL.md — added cross-section context for IAM reviews on HIPAA-bearing projects. When reviewing §5.2 on a project that appears in §5.8's HIPAA-bearing budget catalog, broad roles (`Editor` / `Owner`) deserve secondary-concern flags even though §5.2 doesn't enumerate that. Surfaces §5.2 + §5.7 together for the engineer.

No rule content changed. Same 56 + 85 + 11 rules / sections. Same skill names, same plugin manifest.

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
