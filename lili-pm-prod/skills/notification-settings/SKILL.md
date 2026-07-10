---
name: notification-settings
description: Manage your LiLi PM notification preferences — choose channels (in-app/email/sms/push), set your preferred time and days per category, and send a notification. Use when the user says "change my notification settings", "stop emailing me", "notify me at X time", "send a notification", or similar. (To read your notification inbox, use check-inbox.)
---

# Notification settings

Control how and when LiLi PM reaches you. (To *read* your notification inbox, use
`check-inbox` — this skill is about preferences and sending.)

## Your preferences

- `pm-notifications.get_my_preferences` — show current settings per category.
- `pm-notifications.set_my_preferences` — change them: which channels (in-app,
  email, sms, push) for a category, your preferred delivery time, and which days.
  - Time-based reminders are only sent within your working-hours window, so
    setting your workday hours effectively quiets off-hours pings.

## Sending a notification

- `pm-notifications.dispatch` — send a notification across the chosen channels.
  Useful for pinging a teammate or an alert.

## Notes

- For PHI-bearing organizations, sensitive detail is stripped from email/push
  automatically.
- The daily reminder run is a scheduled admin/system job — not something an end
  user triggers.

Confirm the change (which category, which channels/time) before saving, and read
back the resulting preferences.
