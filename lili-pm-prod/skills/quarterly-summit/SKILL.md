---
name: quarterly-summit
description: Run the quarterly summit — score this quarter's OKRs (auto-formula plus owner override), surface cross-project outcomes, and set next-quarter strategic priorities. Use when the user says "quarterly summit", "score our OKRs", "close the quarter", "end-of-quarter review", or similar. Business-Owner-chaired.
---

# Quarterly Summit

The tenant-wide end-of-quarter ceremony: score this quarter's OKRs, surface
cross-project outcomes, and set next-quarter priorities. Feeds the next OKR-setting
session.

## Phase 1 — load context

- `pm-agents.whoami` — confirm the chair (Business Owner).
- All of this quarter's OKRs (for scoring).
- Project gate advances / closures this quarter; system maturity changes; KPI
  red-counts.

## Phase 2 — score and compose

1. **Score every Objective** — `pm-okr.score_at_close` `{ objectiveId, override? }`.
   The auto-formula runs; the Business Owner may override with a reason.
2. **Compose the narrative** — `pm-reports.render` `{ templateId:"quarterly-summit" }`.
3. Per project (≤5 min): quarter outcomes + strategic lessons.

## Phase 3 — set direction and record

- Identify cross-project themes.
- Set **next-quarter strategic priorities** (input to the OKR-setting session and
  the 13th-Week Reset).
- Recording: each Objective's `score` + `scored_at` is written, plus a quarterly
  `reviews` row (kind `summit`) holding the narrative.

Completion: every Objective for the quarter has a score set, and a summit review row
exists. A high override rate is worth flagging — it signals the auto-formula needs
calibration.
