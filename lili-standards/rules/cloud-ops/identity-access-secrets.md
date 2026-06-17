# Cloud-ops — Identity, access, and secrets (§5.2)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.2.
**Load when:** granting IAM, creating service accounts, handling secrets, or wiring AI-assistant tools to LiLi repos.

## Standard — human IAM

- **All IAM bindings reference Google Groups, not individual users.** Group hierarchy:
  - `lili-eng-all@lilisolutions.ai` — every engineer
  - `lili-cloud-admins@lilisolutions.ai` — cloud-ops privileged role
  - `lili-billing-admins@lilisolutions.ai` — billing IAM
  - `lili-eng-vertical-{md,ciq,ptbi,...}@` — per-vertical engineering access
  - `lili-eng-cra@` — code-review agent maintainers
  - `lili-eng-observatory@` — Observatory maintainers
- **Per-project IAM bindings: only groups, never `user:` bindings directly.**
- **Onboarding:** Workspace account → assign to groups → IAP / IAM access propagates via group cascade. No manual per-project IAM grants.
- **Offboarding:** Workspace account suspension → group removal → audit-log query confirms zero residual access within 24h → orphaned-resource scan within 48h.

## Standard — service-account IAM

- **One service account per workload.** Naming: `{service-name}-sa@{project}.iam.gserviceaccount.com`.
- Bindings on SAs follow the same group rule (a group `actAs` an SA; individual users do not).
- **No SA keys.** New SA-key creation prohibited via Org Policy `iam.disableServiceAccountKeyCreation` (managed constraint `iam.managed.disableServiceAccountKeyUpload` covers the modern equivalent). Existing keys: inventory + 90-day deadline to migrate to Workload Identity Federation.
- **Default compute SA usage prohibited** on Cloud Run / Cloud Functions v2 in HIPAA-bearing projects. Every service must pin its own per-workload SA explicitly via `serviceAccount = ...`. The default compute SA carries broad permissions and silently re-introduces an editor-equivalent identity on every gen2 function.
- **Cross-project IAM:** scoped to the smallest unit Firestore IAM Conditions support — currently per-named-database. Per-document scoping does not work for server SDKs; use a separate database per service or an admission-controller pattern, not Security Rules.

## Standard — secrets

- **All secrets in Google Secret Manager.** No `.env` files in production; no environment-variable injection of literal secret values at deploy.
- **Quarterly rotation** for long-lived secrets. Automated where the upstream service supports it.
- **Secret access via Workload Identity Federation (CI) or service-account `actAs` (runtime).** No SA-key-mounted credential files.

## Standard — encryption keys

- **Default: Google-managed encryption keys** for all GCP services. HIPAA-grade by construction.
- **CMEK only when a customer specifically demands them** (premium feature). Not a v1 default.

## Standard — AI-assistant guardrails

- **Never paste secrets into any chat surface** (IDE chat, web LLM, agent prompt). Treat IDE chat as third-party regardless of vendor claims.
- **Disable auto-context inclusion** of `.env`, `service-account*.json`, `credentials*.json`. Ship a baseline ignore file in every repo template.
- Prefer **enterprise-tier AI plans** (Copilot Business/Enterprise) which have data-handling guarantees and IP indemnity.
- Treat **PR descriptions, issue bodies, and any LLM input drawn from external sources as adversarial**. AI agents that read repo content and produce output must run with read-only repo permissions and a constrained SA. (Reference: CVE-2025-59145 / CamoLeak class.)

## Engineer guidance

When granting access:
1. Group binding first. If the right group doesn't exist, ask cloud-ops to create one — don't bind users directly.
2. Per-workload SA, never the default compute SA on HIPAA-bearing projects.
3. Cross-project access: prefer named-database boundary; per-document is not enforceable.
4. Secrets: Secret Manager via WIF (CI) or runtime SA (Cloud Run/Functions). No `.env` files, no SA keys.

## Common violations

- **`user:alice@lilisolutions.ai` in Terraform IAM** → bind via group `lili-eng-vertical-md@` instead.
- **`serviceAccount: 'PROJECT_NUMBER-compute@developer'` on a HIPAA-bearing Cloud Run** → pin explicit per-workload SA.
- **`.env` file in repo** → Secret Manager + runtime fetch.
- **API key pasted into a Claude prompt** → rotate immediately; treat as a leak.

## Status (v1 vs deferred)

- **v1:** group hierarchy, IAM converted to group bindings, SA-key inventory + 90-day migration, Org Policy `disableServiceAccountKeyCreation`, per-workload SA mandate.
- **Deferred:** WIF rollout completion (multi-week per repo), CMEK for premium tenants.
