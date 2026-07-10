---
name: okrs
description: Set and track objectives and key results in LiLi PM — create objectives and KRs, log the weekly KR confidence, amend a KR mid-cycle, attach milestones, and score objectives at quarter close. Use when the user says "set an objective", "add a key result", "update my KR confidence", "how are my OKRs", "score OKRs", or similar.
---

# OKRs

Objectives and Key Results track **progress toward goals** (KPIs track ongoing
performance — that's a different skill). Confirm ids from a read before editing,
and keep the weekly confidence ritual light.

## Phase 0 — ground

Confirm the objective/KR you mean with `pm-okr.get_objective` / `list_krs` before
changing anything.

## Setting objectives and KRs

- `pm-okr.create_objective` `{ cycleId, statement, ownerType (company|team|individual), ownerId }` — needs an existing quarterly cycle.
- `pm-okr.create_kr` `{ objectiveId, ordinal (1–3), statement, targetValue, unit }`.
  - **Only 3 KRs per objective**, and each tenant has a single top ("Ultimate")
    objective — the system enforces both.
- `pm-okr.create_milestone` / `attach_milestone` / `list_milestones` — checkpoints
  along a KR. (Linking a *task* to a milestone is done in the `tasks` skill.)

## The weekly ritual — confidence

- `pm-okr.update_kr_confidence` `{ krId, confidence (1–10) }` — the regular
  check-in. Every update is kept as history, so it's fine to log often.

## Changing a target mid-cycle

- Use `pm-okr.amend_kr` (not `update_kr`) to change a KR's target value. It needs
  the sponsor's approval and a written reason. The original target is always
  preserved. On "Standard" projects a mid-cycle change may be locked — route it
  through a change request instead (see the `change-requests` skill).

## Quarter close

- `pm-okr.score_at_close` — each KR scores actual ÷ target (capped at 100%); the
  objective's score is the average of its KRs.

Read first, confirm the change, then report the new state (which KR, new
confidence or target).
