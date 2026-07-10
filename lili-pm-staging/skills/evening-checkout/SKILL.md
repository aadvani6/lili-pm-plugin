---
name: evening-checkout
description: Submit my evening check-out (completed tasks, blockers, commitments, reflection). Use when the user says "evening check-out", "log my evening", "wrap up", or any equivalent.
---

# Evening Check-out

Checkout closes the loop on the morning. Load what the day *looked like* before
asking the user to recount it — they shouldn't have to remember their own task
list from memory.

## Phase 1 — load context (in parallel, before asking)

- `pm-agents.whoami` — who's checking out.
- `pm-pulse.get_my_pulse_today` — this morning's `priorities` and `oneThing`,
  so checkout can be scored against what they set out to do.
- `pm-task-reader.list_tasks_due_today` — today's tasks and their current status
  (which flipped to `done`, which didn't).
- `pm-blockers.list_blockers` `{open:true}` — blockers still open tonight.

## Phase 2 — reflect it back

> Today you set out to do **"{oneThing}"** and listed {N} priorities. {X} of
> your {Y} due tasks are marked done; {titles of the unfinished}. {K} blockers
> still open.

This gives the user (and you) an honest picture before they self-report.

## Phase 3 — capture the checkout

Propose the payload from context; let the user confirm/adjust:
- `completed` — task UUIDs finished today. **Pre-fill from the due tasks already
  in `done` status**; ask only about the ambiguous ones.
- `blockers` — short strings for anything blocking them (seed from the open
  blockers list).
- `commitments` — what they carry into tomorrow (seed from unfinished due tasks
  + the morning `oneThing` if it slipped).
- `reflection` — optional note. Prompt lightly: "how did the day feel vs the
  plan?"

Submit via `pm-pulse.submit_evening_checkout`. Summarize the resulting status
(`complete`, or `morning_done` if the morning half is missing). If a blocker is
still open and material, offer `pm-blockers.capture_blocker` to formalize it or
`pm-blockers.resolve_blocker` if they cleared it — but don't push.
