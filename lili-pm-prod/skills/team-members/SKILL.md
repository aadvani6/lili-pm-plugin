---
name: team-members
description: Manage people and access in LiLi PM after initial setup — check who you are, grant or revoke project roles, manage AI-agent trust tiers, block or reactivate a member, and offboard someone leaving with a proper work handoff. Use when the user says "who am I", "grant X a role", "change someone's tier", "someone is leaving", "offboard X", "block this member", or similar. (For first-time org setup, use business-setup.)
---

# Team & members

Ongoing management of the people (and AI agents) in your organization — roles,
trust tiers, and departures. For standing up a brand-new org, use `business-setup`
instead.

## Who am I / who's here

- `pm-agents.whoami` — your own identity, role, tier, and project roles. Call this
  first if identity is unclear.
- `pm-agents.list_agents` — everyone in the org and their role grants.

## Roles

- `pm-agents.assign_project_role` `{ projectId, agentId, role }` where role is
  LEAD | COLLABORATOR | CONTRIBUTOR | ADVISOR | CUSTOMER. Idempotent.
- `pm-agents.revoke_project_role` — remove a grant.

## AI-agent trust tiers

AI ("silicon") agents carry a trust tier (T0–T3) that gates what they may do.
Managing tiers is an owner/admin action, never self-service:
- `assign_tier` / `change_tier` / `list_tier_history`, and `start_leave` to pause
  an agent. Confirm the target and the new tier before changing.

## Someone is leaving — offboard properly (never a bare block)

Follow this order — do **not** just block someone who has open work:
1. Confirm the person **and** which organization (offboarding is per-org; their
   membership in other orgs is untouched).
2. `pm-agents.plan_offboard` `{ agentId }` — surfaces their critical
   responsibilities (leads, owners, etc.) and open tasks, with a suggested
   replacement per project.
3. Present the handoff, get an active in-org replacement, then
   `pm-agents.offboard_agent` `{ agentId, reason, reassignResponsibilitiesTo?, reassignments?, reassignTasksTo? }`.
   - It **refuses** if critical responsibilities aren't reassigned — that's by
     design. Anything left uncovered comes back as `unassignedRemaining`.
4. Confirm what got reassigned.

For a quick, reversible suspension with no handoff, use `block_member`;
`reactivate_member` restores access (but does not auto-restore revoked grants).

## Notes

Creating/archiving whole **organizations** is a platform-admin (super_admin)
action — only relevant if the user holds that role.

Read first, confirm every change (roles and departures are attributable in the
audit log), and report what changed.
