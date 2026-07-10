---
name: accountability-meeting
description: Facilitate the weekly accountability meeting (a ≤20-min standup) — each project reports KR trajectory and blockers, then surface swarm candidates from the red items. Use when the user says "accountability meeting", "weekly standup", "run the weekly accountability review", or similar. Business-Owner-chaired.
---

# Weekly Accountability Meeting

A ≤20-minute standup: each Project Lead reports their KR confidence trajectory and
blockers; the Business Owner picks swarm candidates from the red items. Keep it
tight — going long signals scope creep.

## Phase 1 — load context per project (in parallel)

For each active project, before the meeting:
- `pm-okr.list_krs` `{ projectId }` — current confidence per KR.
- `pm-blockers.list_blockers` `{ projectId, resolved:false }` — open blockers.
  (There's no severity field — rank by impact at read time.)
- `pm-projects.get_project` — current gate + any force-advances this week.

## Phase 2 — the round (≤2 min per lead)

For each Project Lead, present a one-line-per-KR status and the blockers needing
help:

> **{Project}** — KR1 75% green, KR2 50% amber, KR3 40% red. Blockers: {short list}.

## Phase 3 — capture

- The Business Owner names **swarm candidates** from the red items — queue each via
  `pm-blockers.queue_swarm_candidate`, and note who leads the swarm and when it runs
  (`/lili-pm-staging:block-busting-swarm`).
- Finalize `weekly_goals` status for slipped/missed goals; capture Risk/Decision
  rows for systematic slips.
- Record a weekly `reviews` row (kind `accountability`) with the per-project
  committed-vs-delivered snapshot.

Completion: every active lead represented (or excused), and either ≥1 swarm
candidate queued or an explicit "no swarm needed this week" recorded.
