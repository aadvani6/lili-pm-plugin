---
name: quarterly-okrs
description: Run the quarterly OKR-setting session — set each project's Objective and up to 3 Key Results for the new quarter, anchored to the Ultimate Objective, with an owner per KR. Use when the user says "set quarterly OKRs", "OKR-setting session", "new quarter objectives", "plan the quarter", or similar. Business-Owner-chaired.
---

# Quarterly OKR-Setting Session

Set the quarter's Objectives and Key Results, anchored to the tenant's Ultimate
Objective. One Objective per project, **≤3 KRs each**, an owner per KR. For a tenant
with ≤10 projects this is meant to fit in a single ≤4.5h session.

## Phase 1 — load context

- `pm-agents.whoami` — confirm the chair (Business Owner) and authority.
- The tenant's **Ultimate Objective** (re-read it — everything aligns to it).
- Last quarter's scored OKRs — the prior `pm-okr.score_at_close` results.
- Any 13th-Week Reset findings and the strategic roadmap for informal context.

## Phase 2 — propose (the bulk of the session)

1. Re-read the Ultimate Objective aloud.
2. Review last quarter's results.
3. Per project, propose **one Objective** aligned to the UO.
4. For each Objective, propose **≤3 KRs**, each with a named owner.
5. Calibrate: are they stretching? realistic?

Confirm each Objective + its KRs with the group before writing.

## Phase 3 — submit (atomic)

- `pm-planning.submit_quarterly_okr_setting` — this performs one atomic cascade,
  creating each Objective (`pm-okr.create_objective`) and its KRs
  (`pm-okr.create_kr`, ≤3 per objective — the limit is enforced).
- Notify all KR owners.

Completion: every active project has one Objective and ≤3 KRs for the quarter, and
every KR has an owner. Flag any project still missing OKRs before closing.
