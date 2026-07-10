---
name: project-support
description: Hand a finished project off to ongoing support in LiLi PM — create a follow-up package at handoff (warranty/SLA/defect terms, contacts), accept or refuse a support handoff, and review follow-up packages. Use when the user says "hand this project to support", "accept the support handoff", "review follow-ups", or similar.
---

# Project support (post-project follow-up)

When a project finishes, its ongoing responsibilities are handed to a support
system as a **follow-up package** — the warranty, SLA, known defects, and contact
details that support will need.

## What you can do

- `pm-supporting.create_followup` — create the follow-up package at handoff,
  targeting the support system. Capture the warranty / SLA / defect / contact
  details in the package.
- `pm-supporting.accept_handoff` — the receiving support system accepts the
  handoff (records who accepted and when). Not accepting simply leaves it pending.
- `pm-supporting.list_followups` — review follow-up packages.

## Notes

- If a follow-up item later needs its own project (e.g. a big fix), that creates a
  new project (handled in the `projects` skill) linked back to this follow-up.
- This skill is about the support handoff, not the business-system registry itself
  (that's the `systems` skill).

Confirm the project, the target support system, and the package contents before
creating, then report the handoff status.
