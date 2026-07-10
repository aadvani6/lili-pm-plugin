---
name: monday-commitment
description: Run the Monday Cadence of Commitment — commit this week's goals, set end-of-week KR confidence targets, review due milestones, and decide on carry-over blockers. Use when the user says "commit my week", "Monday planning", "start the week", "cadence of commitment", or similar. (Friday's forward-looking draft is /lili-pm-staging:weekly-plan; this Monday ritual commits it.)
---

# Monday Commitment (Cadence of Commitment)

Start the week by turning Friday's proposed plan into explicit commitments: which
KRs move this week, which milestones are due, which tasks are committed. Load the
picture first — don't ask the user to reconstruct their week from memory.

## Phase 1 — load context (in parallel, before asking)

- `pm-agents.whoami` — who's committing (plans are per-agent, per-project).
- `pm-planning.compose_weekly_plan` `{ projectId, weekStartDate }` — the composed
  view: open KRs, due milestones, unplanned tasks, carry-over blockers. (If that
  composed read isn't available, fall back to the individual reads below.)
- `pm-okr.list_krs` `{ projectId }` — active KRs and current confidence.
- `pm-task-reader.list_tasks_by_milestone` — tasks under this week's due milestones.
- `pm-blockers.list_blockers` `{ resolved:false }` — carry-over blockers.

## Phase 2 — reflect it back

> This week: **{N} open KRs**, **{M} milestones due** ({titles}), **{K} carry-over
> blockers**. Last week you committed to {goals} — {x of y} landed.

## Phase 3 — commit

Propose the week's commitment from context; let the user adjust, then:
- **KR confidence targets** — per KR, the end-of-week confidence the user is aiming
  for: `pm-okr.update_kr_confidence` `{ krId, confidence (1–10) }` (append-only; log
  freely).
- **Milestones** — for each due one, confirm on-track vs slip-risk.
- **Carry-over blockers** — decide per blocker: swarm (`/lili-pm-staging:block-busting-swarm`),
  defer, or assign an owner.
- **Commit the week** — `pm-planning.submit_weekly_plan` `{...}`. This flips
  Friday's proposed weekly goals to **committed** and records the Monday planning
  session.

Confirm what was committed and offer to notify the project team that the week's
commitment is published.
