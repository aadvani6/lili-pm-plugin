---
description: Submit my morning pulse (priorities, oneThing, energy, optional notes). Use when the user says "morning check-in", "submit my pulse", "log my morning", or any equivalent.
---

# Morning Pulse

Help the user submit their morning check-in for today via the `pm-pulse.submit_morning_checkin` tool.

The pulse payload requires:
- `priorities` — 1 to 5 short strings describing what the user plans to focus on today
- `oneThing` — the single most important outcome for today (one sentence)
- `energy` — optional 1-10 self-rating of energy/readiness
- `notes` — optional freeform notes

If the user just says "submit my morning pulse" without details, ask them for priorities + oneThing in a single turn. Be brief — this is a 30-second ritual, not an interview.

After submission, confirm the status (`morning_done`) and the date the row landed under. Mention they can run `/lili-pm:check-inbox` to see any reminders or @-mentions waiting for them.

If the tool returns an error indicating the principal isn't configured, point the user at `~/.claude/plugins/lili-pm/principal.json` setup.
