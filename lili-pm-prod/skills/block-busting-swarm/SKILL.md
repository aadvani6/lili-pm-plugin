---
name: block-busting-swarm
description: Convene an ad-hoc block-busting swarm on a stuck blocker — assess its impact, gather paths and owners, then resolve it or re-escalate. Use when the user says "swarm this blocker", "we're stuck on X", "convene a swarm", "block-busting", or similar.
---

# Block-Busting Swarm (ad hoc)

An emergency collaborative unblock session, pulled together when a blocker stays red
past escalation or gets flagged as a swarm candidate. Time-boxed and outcome-focused:
either the blocker clears or it's explicitly re-escalated with a new owner and date.

## Phase 1 — assess

- `pm-blockers.get_impact_radius` `{ blockerId }` — the full blast radius: the
  blocker, its task, the affected project, and sibling open blockers.
- Pull the related tasks/KRs and the blocker's prior unblock attempts (its history).

## Phase 2 — work the swarm

1. **State the problem in one sentence.** (~3 min)
2. **Each participant proposes a path** — round-robin (~15 min). Cross-team
   contributors welcome.
3. **Group-select 1–2 paths.** (~10 min)
4. **Name concrete next actions + owners + due dates** — create each as a task
   (`pm-task-writer.create_task`). (~10 min)

## Phase 3 — resolve or re-escalate

- **Resolved** — `pm-blockers.resolve_blocker` `{ resolutionNotes }` (put the
  root-cause narrative in the notes — there's no separate root-cause field). This
  unblocks the linked task.
- **Still blocked** — record an explicit "still blocked; awaiting {X}" with a new
  owner and date, and re-escalate.
- Record the outcome as a swarm **Decision** (attendees, options considered, chosen
  path, owner).

To flag a blocker for a future swarm rather than running one now, use
`pm-blockers.queue_swarm_candidate`. Completion: the blocker is either resolved or
carries an explicit owner + date. The signal that matters is time-from-candidate-to-swarm
(target ≤1 week).
