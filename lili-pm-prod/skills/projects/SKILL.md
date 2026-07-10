---
name: projects
description: Run projects through their lifecycle in LiLi PM — create a project, advance it through the 6 stages (validate→initiate→plan→execute→handoff→closure), record weekly health, work the 14-item handoff checklist, reassign the lead, and get customer sign-off. Use when the user says "create a project", "advance the gate", "log project health", "run the handoff", or similar.
---

# Projects

A project moves through **6 stages**: validate → initiate → plan → execute →
handoff → closure. Each stage advance needs a named approver and is recorded
permanently. Always read the current state before advising.

## Phase 0 — read state

`pm-projects.get_project` — current stage, gate history, and the last 8 weeks of
health. Read this before recommending any move.

## Creating and editing

- `pm-projects.create_project` `{ name, charter?, category?, sponsorId?, leadId?, customerId? }`.
  - **Category matters:** "Innovation" vs "Standard" changes how KR amendments
    work later (Standard locks mid-cycle KR changes).
- `pm-projects.update_project` — edit fields. Note: this does **not** move the
  stage.

## Moving through stages

- `pm-projects.advance_gate` — approve (moves forward) or reject (stays put; the
  notes capture what's needed). Confirm the approver.
- The **handoff → closure** step is gated by a 14-item handoff checklist — work it
  with `record_handoff_checklist_item` / `list_handoff_checklist`.
- `force_advance_gate` and `fire_standard_exit_trigger` are admin-only overrides
  with heavier audit — only when the user explicitly has that authority.

## Health, lead, and quit decisions

- `pm-projects.record_health_snapshot` — the weekly Green/Amber/Red + a short
  narrative.
- `reassign_lead` — hand the project to a new lead.
- `quit_decision` — record an extend / pivot / abandon decision.

## Customer sign-off

- `request_customer_signoff` returns a one-time token — **surface it to the user
  immediately, it's shown only once**. `record_customer_signoff` logs the result.

Read → confirm the move and approver → report the new stage/health.
