---
name: quarterly-retro
description: Run the quarterly retrospective — wins, frictions, and proposed process changes for next quarter (process improvement, not OKR scoring). Use when the user says "quarterly retro", "retrospective", "what should we change next quarter", "process retro", or similar.
---

# Quarterly Retrospective

A tenant-wide process retrospective: what worked, what didn't, what changes for next
quarter. This is about **process improvement, not OKR scoring** (scoring is the
summit's job). Hangout-style, no strict format.

## Phase 1 — pre-read

- `pm-agents.whoami` — confirm scope.
- `pm-reports.render` `{ templateId:"quarterly-retrospective-input" }` — the
  "what stood out" report.
- Context: summit outcomes (already scored), 13th-Week Reset findings, and process
  incidents this quarter (force-advances, quit decisions, swarms).

## Phase 2 — three rounds

1. **Wins** — each team highlights one cross-project win.
2. **Frictions** — each team highlights one cross-project friction (process, not
   blame).
3. **Proposed changes** — specific process / spec / tooling changes for next quarter.

## Phase 3 — record commitments

- A quarterly `reviews` row (kind `retrospective`) holding the friction report and
  lessons.
- A **Decision** row for each calibration change agreed.
- An **action item per proposed change** — `pm-task-writer.create_task` (assign an
  owner and a due date).

Completion: the retrospective review row exists and every proposed change has an
action-item task. Track action-item completion before the next retro — low
follow-through is the signal to watch.
