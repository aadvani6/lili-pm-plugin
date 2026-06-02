---
description: Submit my evening check-out (completed tasks, blockers, commitments, reflection). Use when the user says "evening check-out", "log my evening", "wrap up", or any equivalent.
---

# Evening Check-out

Help the user submit their evening check-out for today via the `pm-pulse.submit_evening_checkout` tool.

The payload requires:
- `completed` — task UUIDs the user finished today (optional; can be empty)
- `blockers` — short strings describing anything blocking them
- `commitments` — what they're carrying into tomorrow
- `reflection` — optional freeform note (e.g. "good day", "team velocity off")

If the user doesn't remember their tasks, call `pm-task-reader.list_tasks_due_today` first to pull a list, then ask which ones they finished. Be quick — checkout is a 1-minute ritual.

After submission, summarize the row (status should be `complete` or `morning_done` depending on whether the morning half was submitted). If they had blockers, suggest running `pm-blockers.capture_blocker` to formalize one, but don't push.
