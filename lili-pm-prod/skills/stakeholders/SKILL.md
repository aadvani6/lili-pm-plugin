---
name: stakeholders
description: Manage stakeholders and relationships in LiLi PM — add internal or external stakeholders (vendors, advisors, partners, customers), record how they relate to each other, and list stakeholders on a project or system. Use when the user says "add a stakeholder", "record a vendor", "who are the stakeholders", or similar.
---

# Stakeholders

Stakeholders are the people and organizations connected to your work — vendors,
advisors, partners, customers. They're tracked independently of system logins: a
stakeholder does **not** have to be a user of LiLi PM.

## What you can do

- `pm-relationships.create_stakeholder` `{ name, role?, internal|external, ... }`
  — add a stakeholder. Capture what they are (e.g. "supplier", "advisor") in the
  role/description text.
- `pm-relationships.classify_relationship` — record a directed relationship
  between two stakeholders (e.g. "Acme *supplies* Beta").
- `pm-relationships.list_stakeholders` — list them, e.g. for a project or system.

## Keep in mind

Recording someone as a "vendor" or "partner" here is descriptive — it does **not**
grant them any access or role in the system. If they actually need access (e.g. as
an Advisor or Customer on a project), that's a role grant handled in the
`team-members` or `business-setup` skill, not here.

Confirm the stakeholder details before creating, and echo back what was added.
