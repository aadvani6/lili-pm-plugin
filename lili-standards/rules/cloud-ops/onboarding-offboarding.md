# Cloud-ops — Onboarding and offboarding (§5.10)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.10.
**Load when:** spinning up a new service/project, onboarding a new engineer, or offboarding one.

## Standard — onboarding a new app/service

Cloud-ops onboarding checklist:

1. **Project created in the correct folder; named per convention.**
2. **Terraform state bucket created.**
3. **Required labels applied via Terraform** (per §5.8: `vertical`, `service`, `env`, `owner`, `cost-center`).
4. **Service account created per workload; bound to group; no SA keys.**
5. **Secret Manager configured; secrets stored.**
6. **Required logs + metrics + traces emitting** (per §5.4).
7. **Required alerts configured** (per §5.5).
8. **Budget configured** per §5.8.
9. **DR playbook drafted** (org template).
10. **Onboarded to the observability platform** (Phase 1 lifeline at minimum; Phase 2 KPI exporter where applicable).
11. **README updated;** pointers to `ops/standards/`.
12. **CODEOWNERS file:** vertical's group as default reviewer.

Skill-level enforcement: extend the `observatory-onboarding` skill to cover this checklist as a generated PR.

## Standard — onboarding a new engineer

1. **Workspace account created** (`{firstname.lastname}@lilisolutions.ai`).
2. **Added to `lili-eng-all@` group** (gives base IAP access to internal tools).
3. **Added to vertical-specific `lili-eng-vertical-{X}@` group(s)** per assignment.
4. **GitHub team membership applied.**
5. **Workstation setup:** `gcloud` + Workspace SSO configured; `gh auth login` confirmed.
6. **ADC + impersonation configured** (`gcloud auth application-default login --impersonate-service-account ...`).
7. **Onboarding session:** read this document + service architecture for the assigned vertical + relevant runbooks.
8. **First 30 days:** shadow Sev-2 incident response.

Tracked via `ops/checklists/new-engineer.md`.

## Standard — offboarding an engineer

1. **Workspace account suspended.**
2. **All group memberships removed** (cascade).
3. **GitHub team membership removed.**
4. **Audit-log review confirms zero residual access** within 24h.
5. **Orphaned-resource scan within 48h:** any SA the departed engineer was sole owner of; any resource still bound to their email directly; etc.
6. **Ownership transferred** for any service where they were the listed owner.

Tracked via `ops/checklists/offboarding.md`.

## Engineer guidance

When standing up a new service:
1. Walk the 12-point checklist above. Skipping items breaks downstream automation (e.g., missing label → daily inventory drift; missing `cloudops/declaration.yaml` → unscanned by the consistency check).
2. The `observatory-onboarding` skill in lili-cloud-ops automates the lifeline / KPI emission setup.
3. File a PR with all the artifacts (Terraform, declaration.yaml, DR playbook draft, README updates) in one go.

When onboarding a new engineer:
1. Workspace account before anything else — no individual IAM bindings.
2. Group memberships drive access; don't grant per-project IAM directly.
3. ADC + impersonation: they'll hit `serviceusage.serviceUsageConsumer` walls on day 1 — grant narrowly per project per `feedback_lili_git_identity.md` pattern.

When offboarding:
1. Workspace suspension first (cascades to group memberships).
2. Verify within 24h via audit log query.
3. Don't skip the orphaned-resource scan — direct-user bindings hide.

## Common violations

- **New project without a `cloudops/declaration.yaml`** → daily inventory cron will flag.
- **New engineer with individual IAM binding** (not via group) → CI gate on Terraform should fail.
- **Departed engineer still owning an SA / repo** → orphaned-resource scan catches; transfer ownership immediately.

## Checker

- New-app skill enforces checklist as generated PR.
- Cloud Asset Inventory daily scan for direct-user IAM bindings (catches missed offboarding steps).

## Status (v1 vs deferred)

- **v1:** Both checklists drafted; cloud-ops onboarding integrated into the observatory-onboarding skill.
- **Deferred:** Automated provisioning (Workspace + group membership scripted from a single command).
