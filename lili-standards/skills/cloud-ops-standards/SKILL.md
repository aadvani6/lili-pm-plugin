---
name: cloud-ops-standards
description: "LiLi's cloud-ops standards as an on-demand reference for engineers writing or reviewing GCP infrastructure, Terraform, Cloud Run / Functions / SQL deployments, IAM, observability, alerting, or service onboarding. Loads only the relevant §5.x section into context, not the entire 11-domain standard. Use when: creating a new GCP project (\"create a Lili-compliant GCP project\"), writing Terraform for a Cloud Run service / Cloud SQL instance / alert policy, designing IAM bindings (\"how do I grant access on a HIPAA project\"), wiring observability + alerting, writing a DR playbook, filing a `cloudops/declaration.yaml`, or fixing a daily drift/inventory finding from the lili-cloud-ops automation. Covers 11 standard domains: foundation, identity/access/secrets, deployment, monitoring, alerting, backups/DR, HIPAA/HITRUST, cost, incident response, onboarding/offboarding, enforcement model. Output is plain-English markdown findings with concrete fixes."
---

# Cloud-ops standards — engineer-facing reference

You are helping a LiLi engineer write or review GCP infrastructure / operations that follows LiLi's cloud-ops standards. The 11 standard domains are split across files under `rules/cloud-ops/*.md` — load only the section relevant to the current task.

**Source standard:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md`. Sections §5.1 through §5.11.
**Output style:** plain-English markdown — section-grouped findings + concrete fixes.

## When this skill is invoked, do this

### 1. Identify the task type

| User said | What they want |
|---|---|
| "Create a Lili-compliant X" / "How do I set up Y" | **Write-time**: generate Terraform / process steps that meet standards on first pass. Pre-load the relevant sections. |
| "Review this Terraform / IAM / declaration / runbook" | **Review-time**: identify drift from standards, surface as findings with fixes. |
| "Why did the drift / inventory cron flag this?" | **Diagnostic**: load the specific §5.x section the finding references; explain the standard + the violation. |

### 2. Pick which section files to load (progressive disclosure)

**Don't load all 11 files.** Match by what the task touches:

| If the task involves... | Load |
|---|---|
| New project creation, folder placement, naming, billing setup | [`foundation.md`](../../rules/cloud-ops/foundation.md) (§5.1) |
| IAM bindings (groups vs users), service accounts, SA keys, secrets, AI-tool guardrails | [`identity-access-secrets.md`](../../rules/cloud-ops/identity-access-secrets.md) (§5.2) |
| Terraform structure, environments (staging/prod), CI/CD via WIF, Cloud Run v2 spec, gates before merge/deploy, rollback | [`deployment.md`](../../rules/cloud-ops/deployment.md) (§5.3) |
| Logs (required fields, PHI redaction), metrics, traces, dashboards | [`monitoring.md`](../../rules/cloud-ops/monitoring.md) (§5.4) |
| Alert policies, severity tiers (P0/P1/P2), runbook links, alert routing | [`alerting.md`](../../rules/cloud-ops/alerting.md) (§5.5) |
| RPO/RTO classes, backup mechanism per service type, DR playbook, audit-log architecture | [`backups.md`](../../rules/cloud-ops/backups.md) (§5.6) |
| HIPAA-eligible services, BAA, ePHI flows, retention requirements, vulnerability mgmt, pen testing | [`hipaa-hitrust.md`](../../rules/cloud-ops/hipaa-hitrust.md) (§5.7) |
| Cloud SQL provisioning rules, shared staging host, budget thresholds, required labels, idle resources, `cloudops/declaration.yaml` | [`cost-management.md`](../../rules/cloud-ops/cost-management.md) (§5.8) |
| Severity definitions, first-responder, postmortem template | [`incident-response.md`](../../rules/cloud-ops/incident-response.md) (§5.9) |
| New service / engineer onboarding checklists, offboarding | [`onboarding-offboarding.md`](../../rules/cloud-ops/onboarding-offboarding.md) (§5.10) |
| "How is this standard actually enforced?" — layered enforcement model | [`enforcement-model.md`](../../rules/cloud-ops/enforcement-model.md) (§5.11) |

For a typical task, you'll load 1–3 section files. A new-service-onboarding task may need 6–8 (foundation + IAM + deployment + monitoring + alerting + cost + onboarding checklist).

### 3. Apply the standards

Use the standards as written. **Be precise, not exhaustive** — a short list of concrete actions beats a long list of generic compliance reminders.

### 4. Emit findings in plain English

Use this structure (markdown):

```
## Lili cloud-ops standards — review

**Overall:** N issues found across 3 sections (§5.2, §5.4, §5.8).

### §5.2 Identity, access, and secrets — `user:` binding (high)
**File:** `infra/main.tf:42`
IAM binding references `user:alice@lilisolutions.ai` directly. Per §5.2, all IAM bindings must reference Google Groups, never individual users.

**Fix:**
Replace with the group:

    resource "google_project_iam_member" "x" {
      project = var.project_id
      role    = "roles/datastore.user"
      member  = "group:lili-eng-vertical-md@lilisolutions.ai"
    }

If the appropriate group doesn't exist, ask cloud-ops to create it before granting.

### §5.8 Cost management — missing `cloudops/declaration.yaml` (medium)
**Repo:** `lili-ecw-login-service`
No `cloudops/declaration.yaml` at the repo root. Per §5.8, every service must declare `stop_when_idle` and `staging_db` blocks.

**Fix:**
Create `cloudops/declaration.yaml` from the template in `lili-cloud-ops/docs/declaration-guide.md`. Daily inventory scan will flag the project until this lands.
```

For "clean" sections, just say so:

```
### Clean
- §5.3 Deployment: Terraform-driven, WIF wiring present, gen2 execution_environment set.
- §5.5 Alerting: alert policy in Terraform with runbook link.
```

### 5. Cite section numbers

Every finding cites a `§5.x` from the cloud-ops standards plan. Engineers can grep the section number and find the exact standard.

**Where §-citations belong:**

- **In the end-of-output summary paragraph** ✓ (e.g., *"Service is Lili-compliant. Notably: §5.2 per-workload SA; §5.3 explicit gen2; §5.8 required labels."*)
- **In review findings as `### §5.X — <title> (<severity>)` headings** ✓
- **NOT as inline `# §5.X — ...` comments scattered through generated Terraform / HCL** ✗

When **generating code** (Terraform, HCL, YAML), keep the code clean. The §-citations belong in the closing summary, not litter throughout the file. Two acceptable patterns inside generated code:

1. **One file-header compliance comment per `.tf` file** (terse): `# Compliance: §5.2 + §5.3 + §5.8. See infra/README.md for rationale.`
2. **Inline comments only for the non-obvious WHY in plain language** — never the rule citation itself:
   - ✗ `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"  # §5.3 — MUST be explicit on HIPAA-bearing projects`
   - ✓ `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"  # Cloud Run Threat Detection requires gen2`
   - ✓ `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"` (no comment — sufficiently self-evident given the file-header context)

This rule **scopes specifically to write-time code generation**. Review-time findings still use `### §5.X — ...` headings (those are review structure, not code comments).

### 6. Cross-section context — IAM reviews on HIPAA-bearing projects

When reviewing IAM on a project, briefly check whether the project appears in [`cost-management.md`](../../rules/cloud-ops/cost-management.md)'s budget catalog as **HIPAA-bearing prod** (e.g., `lili-md-voice-agent`, `lili-payer-review-dc766`, `lili-md-ai-scribe-dev`, `lili-ecw-automation-staging`). If so:

- Broad roles (`roles/editor`, `roles/owner`) deserve harsher scrutiny than the bare §5.2 rules — flag them as a secondary concern even though §5.2 doesn't enumerate "narrow role X is preferred."
- Cross-project bindings into HIPAA-bearing projects from non-HIPAA projects need to be justified in the PR description.
- Suggest the narrower role per use case: `roles/run.developer`, `roles/datastore.user`, `roles/secretmanager.secretAccessor`, etc., rather than `Editor` / `Owner`.

This isn't a §5.2 rule per se — it's how the engineer-facing skill applies §5.2 *and* §5.7 (HIPAA compliance) together. Surface as "secondary concern" not as a hard violation.

## Hard constraints

- **No PHI / PII / secret values** in output.
- **Cite §5.x sections accurately** — don't invent section numbers.
- **Don't broaden a standard beyond its scope** — §5.2 is about IAM/secrets; don't surface a §5.8 (cost) issue inside a §5.2 finding.

## Severity meanings

| Severity | Meaning |
|---|---|
| `critical` | Hard guardrail violation (SA key created, open Firestore rules, HIPAA-ineligible service in PHI project, no BAA). Block deploy. |
| `high` | Standards violation that risks cost / security / reliability (user-direct IAM, hardcoded secrets, missing PHI redaction). Fix before merge. |
| `medium` | Important but not blocking (missing labels, no declaration.yaml, alert without runbook link). Fix soon. |
| `low` | Nice-to-have (missing JSDoc-equivalent comment on a complex policy, suboptimal naming). Fix opportunistically. |

## Engineer ergonomics

If the user asks "**create a Lili-compliant Cloud Run service**", apply the standards while generating Terraform and add a one-paragraph summary: *"Service is Lili-compliant. Notably: explicit `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"` (§5.3), per-workload SA bound to a group (§5.2), required labels (§5.8), Cloud Trace enabled (§5.4), alert policy with runbook link (§5.5)."*

If the user asks for a **review**, lead with findings.

If the user is **fixing a daily-cron drift finding**, load only the one section that's relevant and propose the minimal fix.

## Versioning

This skill is versioned as part of the `lili-standards` plugin. The source-of-truth is `lili-cloud-ops/ops/cloud-ops-standards-plan.md` — when that doc evolves, open a PR updating the relevant `rules/cloud-ops/*.md` files and bump the plugin version.

## What this is NOT

- **Not the cloud-ops automation itself.** Daily drift detection, budget alerts, inventory scans live in `lili-cloud-ops/tools/`. This skill helps engineers fix the violations those tools surface.
- **Not Terraform Cloud.** This skill writes standards-compliant HCL; it doesn't run plans / applies.
- **Not a GCP API reference.** Use Google's docs for the API surface; this skill enforces LiLi's choices on top.
