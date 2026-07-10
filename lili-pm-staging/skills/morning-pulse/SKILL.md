---
name: morning-pulse
description: Submit my morning pulse (priorities, oneThing, energy, optional notes). Use when the user says "morning check-in", "submit my pulse", "log my morning", or any equivalent.
---

# Morning Pulse

A morning check-in is not a blank form — it's a 60-second **recall + commit**
ritual. Load the user's context first so both you and they start the day
informed, *then* capture the pulse. Don't just ask "what are your priorities?"
cold.

## Phase 1 — load context (do this before asking anything)

Issue these reads **in parallel** (they're independent):
- `pm-agents.whoami` — who is checking in (name, role, tier). Never assume.
- `pm-task-reader.list_tasks_due_today` — what's actually on the plate today.
- `pm-blockers.list_blockers` `{open:true}` — what's stuck and might derail them.
- `pm-pulse.get_my_pulse_today` — has a pulse already landed today? (avoid a dup).
- `pm-pulse.get_pulses_for_user` `{agentId:<self>, limit:1}` — yesterday's
  evening commitments, so today picks up where they left off.
- `pm-notifications.list_inbox` `{unreadOnly:true}` — anything waiting on them.
- `pm-okr.list_objectives` — KRs they own whose confidence is low/at-risk.

If a pulse already exists for today, tell them and ask whether to update it
rather than submitting a duplicate.

## Phase 2 — reflect it back (context for the user)

Give a tight digest so they *recall* rather than guess. For example:

> Morning, {name}. Today you have **{N} tasks due** ({1-2 titles}), **{K} open
> blockers** ({worst one}), and last night you committed to **"{commitment}"**.
> {M} unread inbox items. KR "{kr}" is at confidence {n}/10.

Keep it to a few lines. This is the part Marcelo flagged as missing — the
ritual should help them remember the landscape, not just dump a form.

## Phase 3 — capture the pulse

Now propose a pulse drawn from the context, and let them adjust:
- `priorities` — 1–5 short strings. **Seed them from today's due tasks +
  yesterday's carry-over commitments**, don't make the user invent from scratch.
- `oneThing` — the single most important outcome today (one sentence). Suggest
  the highest-leverage item (e.g. the task unblocking others, or the at-risk KR).
- `energy` — optional 1–10 self-rating.
- `notes` — optional freeform.

Submit via `pm-pulse.submit_morning_checkin`. Confirm the status (`morning_done`)
and the date the row landed under. If anything looked urgent in Phase 1 (a fresh
escalation, a red blocker), point to it and offer the right next step
(`/lili-pm-staging:check-inbox`, `pm-blockers.resolve_blocker`).

If the tool returns a "principal not configured" error, point the user at
`~/.claude/plugins/lili-pm/principal.json` setup.
