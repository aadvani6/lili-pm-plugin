---
name: monthly-review
description: Run the monthly review + planning — read the monthly digest, review each project's KR trajectory and gate progress, and set next-month focus areas. Use when the user says "monthly review", "monthly planning", "end-of-month review", "review the month", or similar.
---

# Monthly Review + Planning

A monthly retrospective plus next-month planning — heavier than the weekly rituals,
focused on patterns and strategic adjustment. Business-Owner-chaired with the
Project Leads.

## Phase 1 — load context

- `pm-agents.whoami` — confirm the chair / scope.
- `pm-reports.render` `{ templateId:"monthly-digest" }` — the LLM-narrated monthly
  digest (this is the main input; read it first).
- Alongside the digest, note per project: KR confidence trajectory, gate
  advances / force-advances / quit decisions, cumulative blocker resolution time,
  and any system maturity changes.

## Phase 2 — review the month (≤3 min per project)

For each active project, walk:
- KR trajectory comment (what moved, what stalled).
- Gate progress.
- Notable wins / misses.

## Phase 3 — plan next month + record

- Identify **next-month focus areas** per project.
- Update maturity profiles where the annual cadence is due (`/lili-pm-staging:systems`).
- Capture any Risks / Decisions surfaced.
- Record it: a monthly `reviews` row (the retrospective) **and** a monthly
  `planning_sessions` row (next-month focus).

Completion: a monthly review row and a monthly planning row exist for the month, and
every active project was commented on. Watch next-month-focus churn across months —
high churn is a strategy-drift signal worth naming.
