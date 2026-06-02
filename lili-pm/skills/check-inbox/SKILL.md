---
description: Show my lili-pm notifications inbox. Use when the user says "check my inbox", "what's pending", "any notifications", or asks about pulse reminders / blocker escalations / change-request decisions.
---

# Check Inbox

Pull the user's unread notifications via `pm-notifications.list_inbox` with `{unreadOnly: true}`.

Group the output by `category` (e.g. `pulse_reminder`, `blocker_escalation`, `cr_decided`, `mention`). For each item, show:
- title
- body (if present)
- the actionable next step (e.g. for `pulse_reminder` → "run /lili-pm:morning-pulse", for `cr_decided` → "review CR `<id>`")

If the inbox is empty, say so cheerfully — "inbox zero, you're caught up."

After the user has reviewed, ask if they'd like to mark items as read. If yes, call `pm-notifications.mark_read` with the ids. Don't auto-mark — the user should explicitly acknowledge.
