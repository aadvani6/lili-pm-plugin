---
name: okr-health-check
description: Run the weekly Project-Lead OKR health check — log a confidence snapshot (1–10) for each KR, flag red KRs with a mitigation, and handle mid-cycle amendments. Use when the user says "OKR health check", "update my KR confidence", "weekly KR review", "how healthy are my KRs", or similar.
---

# OKR Health Check (Project-Lead weekly)

Each week the Project Lead records a confidence snapshot for every KR and flags the
ones at risk. Do it before the accountability meeting so the numbers are fresh.

## Phase 1 — load context (in parallel)

- `pm-agents.whoami` — confirm the lead / project.
- `pm-okr.list_krs` `{ projectId }` — KRs and last week's confidence.
- `pm-task-reader.list_tasks_by_milestone` — completion under each KR's milestones.
- `pm-blockers.list_blockers` `{ projectId }` — blockers on the KRs' milestone tasks
  (blockers attach to tasks, so filter by the KR's milestone tasks).

## Phase 2 — reflect per KR

> KR1 "{...}" was **7/10** last week; {2 of 3} milestone tasks done, no blockers.
> KR3 "{...}" was **4/10**; blocked by {X}.

## Phase 3 — submit confidence (per KR, ≤3 per objective)

For each KR, submit `pm-okr.update_kr_confidence` `{ krId, confidence (1–10), note? }`:
- **Red (≤4)** — prompt for a mitigation plan.
- **Amber (5–7)** — prompt for the key risk.
- **Green (≥8)** — a one-line note suffices.

Every submit appends a new snapshot (append-only — never an overwrite).

### Amending a KR mid-cycle
- **Innovation project** — `pm-okr.amend_kr` (fires a calibration warning).
- **Standard project** — amendment is locked; file a change request instead
  (`/lili-pm-staging:change-requests`).

Completion: every KR has a confidence snapshot logged this week. Flag any sudden
drop for the alignment dashboard.
