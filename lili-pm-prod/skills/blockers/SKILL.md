---
name: blockers
description: Capture and clear blockers in LiLi PM — raise a blocker, route it to an owner, escalate it, resolve or reopen it, and see what's blocked plus its blast radius. Use when the user says "I'm blocked", "raise a blocker", "escalate this", "what's blocking us", "resolve the blocker", or similar.
---

# Blockers

A blocker is an impediment, usually tied to a task. Raising one against a task
flips that task to `blocked`; clearing it lets work resume.

## Reading

- `pm-blockers.list_blockers` `{open:true}` — what's currently stuck.
- `pm-blockers.get_blocker` — one blocker's detail.
- `pm-blockers.get_impact_radius` — the full blast radius: the blocker, its task,
  the affected project, and sibling open blockers. Use this before escalating so
  the user sees what's at stake.

## The lifecycle

1. `pm-blockers.capture_blocker` `{ title, severity, taskId?, projectId? }` —
   raise it. If tied to a task, that task becomes `blocked`.
2. `pm-blockers.route_blocker` — assign it to whoever should clear it.
3. `pm-blockers.escalate_blocker` — move it up a level when it's stuck (the
   system tracks how many times it's been escalated).
4. `pm-blockers.resolve_blocker` — clear it with resolution notes.
5. `pm-blockers.reopen_blocker` — if it comes back.

## Notes

- `queue_swarm_candidate` (flagging a blocker for a "block-busting swarm") is an
  admin-level action — only offer it when the user has that authority.
- Attaching a blocker directly to a task is done from the `tasks` skill; this
  skill owns the blocker's own lifecycle.

Confirm the target blocker before routing/escalating/resolving, and report the
new state plus who now owns it.
