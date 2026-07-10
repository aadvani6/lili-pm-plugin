---
name: alignment
description: Monitor delegation alignment across your LiLi PM agent team — flag a confidence (Green/Amber/Red) divergence between a delegator and a delegatee, list divergences, and read the alignment dashboard (health snapshots, open-blocker counts, recent divergences). Use when the user says "flag a divergence", "review alignment", "show the alignment dashboard", or similar.
---

# Alignment

Alignment tracks where a **delegator and a delegatee disagree** on how a piece of
delegated work is going — one flags it Green, the other Red. Surfacing these gaps
early keeps a team honest about status.

## What you can do

- `pm-alignment.flag_divergence` — record a divergence where the delegator's
  confidence flag (G/A/R) differs from the delegatee's on a delegation.
- `pm-alignment.list_divergences` — review divergences (they're only ever added,
  so the record is a full history).
- `pm-alignment.get_dashboard_state` — the composed alignment dashboard: health
  snapshots, open-blocker counts, and recent divergences in one view.

## Notes

- Flagging a Red divergence surfaces the agent for review — it doesn't
  automatically change anyone's trust tier (that's the `team-members` skill).
- This skill reports and aggregates; it doesn't send notifications or change tiers.

Confirm the delegation and the two flags before recording, then summarize the
dashboard rather than dumping raw data.
