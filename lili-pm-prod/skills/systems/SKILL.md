---
name: systems
description: Manage business systems in LiLi PM — register systems and subsystems, advance their SDLC stage, assign owners/members/AI-supervisors, record the 7-dimension maturity profile and live implementation tracker, define elements, log maintenance, and retire a system. Use when the user says "register a system", "assign a system owner", "update maturity", "retire this system", or similar.
---

# Business systems

A business system is a durable capability of the organization (e.g. "Clinical
Ops", "Sales") with an SDLC stage, subsystems, an owner, and a maturity profile.

## Phase 0 — read state

`pm-systems.get_system` (and `get_implementation_tracker`) before advising on any
change. `list_systems` / `get_subsystem_tree` to see the landscape.

## Register and structure

- `pm-systems.register_system` `{ name, ownerId, parentSystemId?, description?, category? }`.
  Root systems omit `parentSystemId`; subsystems pass the parent's id.
  - **Exactly one person owns each system** (a carbon owner).
  - The subsystem hierarchy can't loop — a system can't end up under itself. Pass
    `parentSystemId=null` to detach.
- `assign_subsystem`, `assign_owner`, `assign_member`, `assign_silicon_supervisor`
  (AI supervisors need an explicit scope).
- `define_element` — declare the parts that make up the system.

## Stage, maturity, and maintenance

- Advance the SDLC stage with `pm-systems.update_system`.
- `update_maturity_profile` — the 7-dimension YES/PARTIAL/NO quarterly assessment
  (kept as history).
- `update_implementation_tracker` — the live per-dimension status
  (OK / attention-needed / breaching); distinct from the quarterly assessment.
- `route_maintenance` — log maintenance work.

## Retiring

- Retire a system with `pm-systems.initiate_retirement_project` — it spins up a
  proper retirement project. **Prefer this over deletion.** (`delete_system` is a
  hard admin-only cleanup that cascades and refuses if the system has children.)

Read → confirm → report what changed (system, stage, owner, or maturity).
