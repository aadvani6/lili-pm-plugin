---
name: friday-celebration
description: Run the Friday Cadence of Celebration — recognize what shipped this week, celebrate wins, note KR confidence movement, and capture one team learning. Use when the user says "celebrate the week", "Friday celebration", "what did we ship", "cadence of celebration", or similar.
---

# Friday Celebration (Cadence of Celebration)

Close the week with recognition: what shipped, who shipped it, what we learned.
This is a **record of the conversation, not a state change** — it does not mutate
OKRs or tasks.

## Phase 1 — load context (in parallel, before asking)

- `pm-agents.whoami` — who's running it (and the project).
- `pm-task-reader.list_tasks` `{ projectId, status:"done", completedThisWeek:true }`
  — tasks shipped this week (+ milestone completions).
- `pm-okr.list_krs` `{ projectId }` — KR confidence movement (this week vs last).
- `pm-pulse.get_pulses_for_team` `{ projectId, dateRange:thisWeek }` — the team's
  energy trajectory.
- `pm-projects.get_project` — any gate advances this week.

## Phase 2 — render the wins

> This week the team shipped **{N} tasks** ({highlights}), advanced {gate/milestone},
> and **KR "{kr}" moved {a}→{b}**. Team energy: {rising/steady/falling}.

## Phase 3 — celebrate and capture

- Invite each person to name **one win they're proud of** (≤200 chars) and optional
  shout-outs to teammates.
- Discuss KR confidence movement ("KR1 went 6→8 — what unlocked that?"). Confidence
  is the 1–10 scale, not a percentage.
- Capture **one team learning** (≤500 chars): "What's the one thing we learned this
  week?"
- Record it: a celebration note (`context_type='project'`, tag `celebration`) plus a
  weekly `reviews` row marking the celebration as held. The learning feeds the
  weekly digest report.

Keep it light — no completion pressure, participation is voluntary. Don't change any
OKR or task status here.
