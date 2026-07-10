---
name: business-setup
description: Guided setup of a business in LiLi PM — register business systems, create projects, add people, and assign roles. Use when a system owner says "set up my business", "onboard my organization", "create my projects", "add my team", "get started", or similar. This is OWNER/business onboarding, distinct from engineer plugin install.
---

# Business setup (owner onboarding)

This guides a **system owner** (not an engineer installing the plugin) through
standing up their organization in LiLi PM: business systems → projects → people →
roles. It's conversational and tool-driven — confirm each step with the user
before writing, and never invent UUIDs (resolve them from list/read tools).

## Phase 0 — ground

Call `pm-agents.whoami` to confirm who's setting up (and their tenant + role).
Business setup generally needs an admin/System-Owner-tier caller; if `whoami`
shows a lower tier, say what's possible and what will be denied rather than
failing mid-flow.

Then read current state so you don't duplicate: `pm-systems.list_systems`,
`pm-projects.list_projects`, `pm-agents.list_agents`. Show a short "here's what
exists" summary and ask what they want to add.

## Phase 1 — business systems (the structure)

Ask what business systems/areas the organization runs (e.g. "Engineering",
"Clinical Ops", "Sales"). For each, after confirming:
- `pm-systems.register_system` `{ name, ownerId, parentSystemId?, description?, function?, category? }`
  - `ownerId` is a carbon agent UUID — resolve from `list_agents` (or create the
    person first in Phase 3 and come back). Root systems omit `parentSystemId`;
    sub-systems pass the parent's id.

## Phase 2 — projects

Ask what initiatives they're running. For each, confirm then:
- `pm-projects.create_project` `{ name, charter?, category? (operational|strategic|innovation|standards), sponsorId?, leadId?, customerId? }`
  - `sponsorId`/`leadId` are agent UUIDs (resolve from `list_agents`). If the
    lead isn't created yet, do Phase 3 first, then set the lead.

## Phase 3 — people & roles

Add the team, then grant project roles:
- Per person: `pm-agents.create_agent` `{ email, displayName, type: "carbon"|"silicon" }`
  (idempotent on email per tenant — re-running returns the existing agent).
- Per grant: `pm-agents.assign_project_role` `{ projectId, agentId, role }` where
  role ∈ LEAD | COLLABORATOR | CONTRIBUTOR | ADVISOR | CUSTOMER. Idempotent.

Echo back a who-has-what summary from `list_agents` so the owner can verify.

## Phase 4 — OKRs (optional)

If they want objectives now and a quarterly cycle exists, offer:
- `pm-okr.create_objective` `{ cycleId, statement, ownerType (company|team|individual), ownerId, confidenceCalibrationMode? }`
- `pm-okr.create_kr` `{ objectiveId, ordinal (1–3), statement, targetValue, unit, confidence? }`
If no cycle exists yet, say OKR setup needs a quarterly cycle first and move on —
don't block the rest of onboarding on it.

## Offboarding (the reverse)

When someone leaves or rotates off, use the offboarding pair — don't bulk-dump:
1. `pm-agents.plan_offboard` `{ agentId }` — inspects their open work grouped by
   project and suggests a per-project new owner.
2. `pm-agents.offboard_agent` `{ agentId, reason, reassignments?: [{toAgentId, taskIds}], reassignTasksTo? }`
   — retires them, revokes grants, and routes tasks per the plan (fallback owner
   for the rest; anything uncovered comes back as `unassignedRemaining`).

## Style

Owners aren't engineers — keep it plain, one decision at a time, confirm before
each write, and summarize what got created at the end (systems, projects, people,
roles). The same flow backs the admin UI's setup screens.
