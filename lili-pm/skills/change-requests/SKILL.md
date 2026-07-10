---
name: change-requests
description: Handle change requests in LiLi PM — raise a CR against a project/objective/KR/task/milestone, decide it (accept/reject/request-info), discuss it in a thread, withdraw it, and apply an accepted change. Use when the user says "raise a change request", "review this CR", "approve/reject the CR", "discuss the change", or handles external customer change feedback.
---

# Change requests

A change request (CR) proposes a change to a project artifact — a project,
objective, KR, task, or milestone. This skill **records the decision and the
discussion**; the actual edit is applied to the owning area once the CR is
accepted.

## Raising a CR

- Internal: `pm-change-requests.submit_change_request` `{ targetType, targetId, summary, proposedChange }`. Raising internally needs a Project Lead / Sponsor / Customer Liaison level.
- External (customer feedback via a shared link): `submit_external` — the one path
  that accepts a signed-URL token instead of a logged-in user.

## Reviewing and deciding

- `pm-change-requests.list_change_requests` — see what's open.
- `add_thread_message` / `list_thread` — discuss it back and forth.
- `decide_change_request` — **accept**, **reject**, or **request more info**. Only
  the designated deciders decide; the skill just records their call.
- `withdraw_change_request` — the submitter can pull it back while it's still
  open (before a decision).

## Applying an accepted change

- `update_artifacts` applies an accepted CR's change by handing it to the owning
  area (projects / OKRs / tasks). It's not a general editor — it only applies what
  was accepted.
- `manage_entity_suggestion` — promote a suggested new entity that came in with
  the CR.

Confirm which CR and which decision before acting, and report the outcome and any
change that got applied.
