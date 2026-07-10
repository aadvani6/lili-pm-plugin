---
name: check-inbox
description: Show my lili-pm notifications inbox. Use when the user says "check my inbox", "what's pending", "any notifications", or asks about pulse reminders / blocker escalations / change-request decisions.
---

# Check Inbox

## Phase 1 — ground + load

- `pm-agents.whoami` — confirm whose inbox this is (the inbox is per-principal).
- `pm-notifications.list_inbox` `{unreadOnly:true}` — the unread items.

(Issue both together.) If the user asks "what's pending" more broadly, also pull
`pm-inbox.list_pending` for unprocessed captures.

## Phase 2 — present, grouped and actionable

Group by `category` (`pulse_reminder`, `blocker_escalation`, `cr_decided`,
`mention`, …). For each item show title, body (if present), and the **concrete
next step**, resolved against real tools — not a generic "follow up":
- `pulse_reminder` (morning/evening) → run `/lili-pm-staging:morning-pulse` or
  `/lili-pm-staging:evening-checkout`.
- `blocker_escalation` → open the blocker (`pm-blockers.list_blockers`) and offer
  `pm-blockers.resolve_blocker` if it's theirs to clear.
- `cr_decided` → "review CR `<id>`".
- `mention` → point at the task/project referenced.

Lead with the highest-severity items (escalations, decisions) rather than raw
chronological order. If the inbox is empty, say so cheerfully — "inbox zero,
you're caught up."

## Phase 3 — acknowledge

After the user reviews, ask whether to mark items read. If yes, call
`pm-notifications.mark_read` with the ids. **Never auto-mark** — acknowledgement
is the user's to give.
