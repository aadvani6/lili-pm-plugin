# Cloud-ops — Cost management (§5.8)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.8.
**Load when:** provisioning a new Cloud SQL instance, designing staging/sandbox infra, setting budgets / alerts, labeling resources, or declaring service idle policy.

## Standard — billing structure

- Per-vertical billing accounts for production projects. One per active vertical.
- Shared sandbox billing account for sandbox folder + Gemini auto-projects.
- All billing accounts renamed from "My Billing Account N" to descriptive names.
- `roles/billing.admin` granted via `lili-billing-admins@` group (at least two members).

**Budget envelope per vertical: $1M / year** (~$83.3K/month ceiling for all projects under a vertical's billing account). Per-project budgets sum to a small fraction — slack is deliberate.

## Standard — Cloud SQL provisioning rules (binding)

These rules exist to prevent the cost-trap pattern that triggered incident *2026-06-04 BA-014058 budget-50%-on-day-4*.

1. **Machine series MUST be N2 or N2D.** Cloud SQL does not permit changing the machine *series* on an existing instance. Provisioning on a legacy shared-core series (`db-f1-micro`, `db-g1-small`) locks the instance to that series — any upward scaling later requires instance recreation + data migration. N2 / N2D preserves freely-changeable vCPU/memory in-place.
2. **Smallest acceptable starter tier: `db-custom-1-3840` on N2** (1 vCPU / 3.75 GB RAM, ~$25/month). Use this for all new non-prod provisioning. Scale upward in-place as load demands; never start above what's needed.
3. **Non-HIPAA staging databases MUST use the shared host instance** at `projects/lili-shared-staging-db/instances/shared-staging`. Each consumer service gets a dedicated database within the shared instance, accessed via Cloud SQL Auth Proxy + per-database user. Reduces per-staging cost from ~$70/month to ~$0 marginal. Compliance declared via `staging_db.use_shared: true` in `cloudops/declaration.yaml`. App MUST support `ipType=PUBLIC`.
4. **HIPAA-bearing instances MUST be isolated**, one per HIPAA-bearing project. The shared-staging instance does NOT host PHI under any circumstances. Compliance declared via `staging_db.hipaa_isolated: {instance, reason}`.
5. **Production-tier Cloud SQL is the exception, not the default.** Provisioning a `db-custom-2-7680` (or larger) outside a true production project requires a documented load-test result in the project's PRD, reviewed by cloud-ops owner.

## Standard — budget targets

See [`lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.8](https://github.com/lilisolutionsai/lili-cloud-ops/blob/main/ops/cloud-ops-standards-plan.md#58-cost-management) for the current canonical table.

Default thresholds:
- **Production:** 50 / 80 / 100 / **150 hard cap**
- **Paused projects:** 50 / 100 / **150 cap**
- **Sandbox:** 50 / 80 / **100 HARD KILL**

**BA-wide budgets are NOT used as the primary alert ceiling** — they're too blunt when projects on the same BA are at different scales. Per-project budgets are primary; BA-wide cost-anomaly detection (forecasted-spend vs trailing 7-day moving average) is secondary.

## Standard — labels on every resource

- `vertical` (e.g., `lili-md`, `complianceiq`, `internal`)
- `service` (e.g., `ecw-automation`, `observatory-ui`)
- `env` (`prod`, `staging`, `sandbox`)
- `owner` (group email)
- `cost-center` (when finance taxonomy ships)

Enforced via Org Policy `gcp.requiredLabels`. Resources without required labels fail Terraform plan.

## Standard — idle always-on resource policy

Always-on resources (Cloud SQL, Compute Engine, GKE node pools, Memorystore) bill 24/7 regardless of traffic. Scale-to-zero (Cloud Run, Cloud Functions Gen2, Cloud Run Jobs, BigQuery on-demand) bill on use.

### Provisioning rule (design-time)

Any new resource that bills 24/7 in a non-prod env (`env=staging`, `env=sandbox`, `env=dev`) MUST either:
- (a) use a scale-to-zero alternative where one exists for the workload class, OR
- (b) be tagged with a documented `stop-when-idle` policy stating who restarts it, when, and the expected daily idle window, AND have a runbook procedure for the start/stop cycle.

Compliance is declared via the `stop_when_idle` block in `cloudops/declaration.yaml`:
- Scale-to-zero services declare `not_applicable: true` with a reason.
- Always-on services list each resource under `resources[]` with `restart_owner`, `policy`, and (optional) `restart_command`.

### Operating rule (continuous)

Cloud-ops owner runs an idle-resource audit at least monthly using Cloud Asset Inventory + billing-export anomaly detection. Always-on non-prod resources with no measurable application traffic in the trailing 14 days are flagged to the owner; if not justified, the resource is stopped (not deleted) within 7 days. Storage retained; compute paused.

## Stop-when-idle defaults

| Service | Stop mechanism | Reversibility | Storage cost retained |
|---|---|---|---|
| Cloud SQL | `gcloud sql instances patch <name> --activation-policy=NEVER` | Restart in ~2 min via `--activation-policy=ALWAYS` | Yes (~$0.17/GB-month on PD-SSD) |
| Compute Engine VM | `gcloud compute instances stop <name>` | Restart in seconds | Yes |
| GKE node pool | `gcloud container clusters resize <cluster> --num-nodes=0` | Scale up in ~2 min | Cluster control-plane cost continues |
| Memorystore | (no stop — only delete) | Snapshot before delete | n/a |

## Declaration.yaml — required blocks

Every service operating on LiLi GCP MUST file `cloudops/declaration.yaml` at its repo root. Two blocks required for §5.8 compliance:

| Block | Purpose | Branches |
|---|---|---|
| `stop_when_idle` | Idle-resource policy | `not_applicable: true` (scale-to-zero only) OR `resources[]` listing every always-on resource + its restart owner |
| `staging_db` | Cloud SQL placement per rules #3 + #4 | `use_shared: true` (non-HIPAA, shared host); `hipaa_isolated: {instance, reason}` (HIPAA, per-instance); `none: true` (no Cloud SQL at all) |

**Three enforcement layers:**
1. **Schema validation** — CI rejects malformed declarations before merge.
2. **Per-service consistency check** — daily check compares declared `staging_db` against actual Cloud SQL state. Drift posts to cloud-ops Chat.
3. **Org-wide inventory scan** — daily scan flags any SQL instance not covered by a declaration.

See [`lili-cloud-ops/docs/declaration-guide.md`](https://github.com/lilisolutionsai/lili-cloud-ops/blob/main/docs/declaration-guide.md) for schema, examples, CI wiring.

## Engineer guidance

When creating a new resource:
1. Add the required labels (`vertical`, `service`, `env`, `owner`). Terraform plan fails without them.
2. If Cloud SQL: pick N2 / db-custom-1-3840 to start. Non-HIPAA staging → shared host. HIPAA → per-instance.
3. If non-prod always-on (SQL, VM, GKE): wire the stop-when-idle policy in `cloudops/declaration.yaml`.
4. Check the per-project budget; alert thresholds default to 50/80/100/150.

## Common violations

- **Cloud SQL on `db-f1-micro` / `db-g1-small`** (legacy series) → recreate on N2 db-custom-1-3840.
- **Non-HIPAA staging with its own per-project Cloud SQL** → migrate to shared host.
- **Missing labels on a Terraform-managed resource** → plan fails.
- **Always-on VM in staging with no `stop_when_idle` block** → add to declaration.yaml.
- **No `cloudops/declaration.yaml` in service repo** → file one before first deploy.

## FinOps review cadence

- Monthly: per-project cost trend review (auto-generated report).
- Monthly: idle-resource audit (Cloud Asset Inventory + billing-export over trailing 14 days).
- Quarterly: per-vertical P&L attribution + budget refresh.
- Anomaly alerts: any project's cost > 2× its 7-day moving average fires P1.

## Status (v1 vs deferred)

- **v1:** Budget per project (revised catalog 2026-06-06); required labels; alert routing; idle-resource policy + monthly audit; runbook stop/start procedures; Cloud SQL provisioning rules (N2 mandate, smallest-acceptable-starter, shared-staging-host requirement); shared host project operational.
- **Deferred:** Anomaly detection function (gates BA-wide secondary alerting); per-tenant cost attribution; automated stop-when-idle scheduling (scheduled SQL stop/start); declarative `staging_db.use_shared` schema block (Phase 2 of shared-staging work).
