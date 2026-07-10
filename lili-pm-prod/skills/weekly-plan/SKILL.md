---
name: weekly-plan
description: Submit my weekly plan. New policy (per 2026-06-02 Marcelo sync) — weekly planning happens at the END of the work week (Friday) for the following week, not Monday morning. Use when the user says "weekly plan", "Friday planning", "plan next week", or similar.
---

# Weekly Plan

**Policy:** weekly planning is end-of-week. `periodStart` = **next Monday's
date** (the Monday after submission). Planning Friday lets the team see each
person's commitments before the weekend and surfaces blockers early.

A good weekly plan is grounded in how the week actually went and what's
outstanding — load that first, don't ask the user to plan from a blank page.

## Phase 1 — load context (in parallel, before asking)

- `pm-agents.whoami` — who's planning (and their `projectRoles[]`).
- `pm-planning.get_planning_history` `{cadence:"weekly", limit:1}` — last week's
  plan: which goals/committed tasks were set, to check what carried over.
- `pm-task-reader.list_tasks` — open tasks (not `done`) that are candidates for
  next week's commitments, especially ones with a `deadline` next week.
- `pm-okr.list_objectives` — KRs the user owns and their current confidence, so
  `kr_confidence_targets` are set deliberately, not arbitrarily.
- `pm-blockers.list_blockers` `{open:true}` — blockers that should shape next
  week's plan or be escalated before the weekend.

## Phase 2 — reflect it back

> Last week you committed to **{goals}** ({n} of {m} tasks closed). Open and due
> next week: {task titles}. KR "{kr}" sits at {conf}/10. {K} blockers still open.

## Phase 3 — capture the plan

Propose `payload` from the context; let the user adjust:
- `goals` — 1–3 weekly goals (carry forward unfinished ones explicitly).
- `kr_confidence_targets` — per KR, the confidence the user is targeting next
  week (anchored to today's actual confidence).
- `committed_tasks` — task ids committed for next week (seed from the open/due
  list, don't ask them to recall ids).
- `milestone_reviews` — milestones expected to flip.

Submit via `pm-planning.submit_weekly_plan` with `periodStart` = next Monday.
Confirm the row, and mention the team can read it via
`pm-planning.get_planning_history` and that Monday's standup should reference it.
If a blocker looked weekend-critical in Phase 1, flag it before finishing.
