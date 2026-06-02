---
description: Submit my weekly plan. New policy (per 2026-06-02 Marcelo sync) — weekly planning happens at the END of the work week (Friday) for the following week, not Monday morning. Use when the user says "weekly plan", "Friday planning", "plan next week", or similar.
---

# Weekly Plan

Help the user submit their weekly plan for the upcoming week via the `pm-planning.submit_weekly_plan` tool.

**Policy:** weekly planning is now end-of-week. The `periodStart` field should be **next Monday's date** (the Monday after the user submits). This lets the team know what each person is committed to before the weekend, and surfaces blockers early.

The payload requires:
- `periodStart` — the Monday of the week being planned (YYYY-MM-DD)
- `payload` — freeform jsonb. Suggested shape:
  - `goals` — 1-3 weekly goals
  - `kr_confidence_targets` — per KR, the confidence level the user is targeting
  - `committed_tasks` — task ids the user is committing to next week
  - `milestone_reviews` — any milestones whose status the user expects to flip

Ask the user for goals + committed tasks if they don't volunteer them. Call `pm-task-reader.list_tasks` to pull a candidate task list when helpful.

After submission, mention the team can read the plan via `pm-planning.get_planning_history` and that Monday's standup should reference this plan.
