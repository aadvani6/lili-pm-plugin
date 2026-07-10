---
name: reports
description: Generate reports and digests in LiLi PM — a daily digest, project status, or blocker summary — scoped to what you're allowed to see, plus listing the available templates. Use when the user says "give me a status report", "daily digest", "weekly summary", "project status report", "show report templates", or similar.
---

# Reports

Reports are narrative summaries composed from your existing data. What a report
includes depends on your role: a member sees their own, a lead sees their team's,
an admin sees everything.

## What you can do

- `pm-reports.list_templates` — see the available report types (e.g.
  `daily_digest`, `project_status`, `blocker_summary`).
- `pm-reports.render` `{ type, scope, periodStart, force? }` — generate a report.
  - The same report (same type/scope/period) is reused if already generated; pass
    `force=true` to regenerate it in place.

## Notes

- Reports are read-only — they compose data that already exists; they don't create
  or change anything.
- Delivering a report to someone (email/etc.) is a separate step handled by
  notifications.

Ask which report and for what scope/period, then render it and present the
narrative — offer to regenerate if the underlying data changed.
