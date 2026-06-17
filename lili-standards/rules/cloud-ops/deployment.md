# Cloud-ops — Deployment and change management (§5.3)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.3.
**Load when:** writing Terraform, defining environments (staging/prod), wiring CI/CD, deploying Cloud Run services, planning rollback, or making manual production changes.

## Standard — IaC

- **Terraform mandatory** for any project that creates GCP resources beyond a hello-world.
- **One state bucket per project**: `lili-{project-id}-tfstate`. Versioned. Replicated to a secondary GCS bucket in a different region.
- Per-environment isolation via Terraform workspaces (not separate state buckets per environment) for projects with multiple environments.
- Variables per environment via `*.tfvars` files in `infra/envs/{prod,staging}/`. No environment-specific code paths inside main `.tf` files.

## Standard — environments (tiered by criticality)

| Project class | Environments required | Rationale |
|---|---|---|
| Customer-facing / PHI-bearing | **staging + prod** | Tested before prod. Staging uses synthetic / de-identified data only. |
| Internal tools (Observatory, code-review agent, LiLi PM, backups) | **prod only acceptable** | Feature flags + careful change management as the safety net. |
| Sandbox / experimental | **prod only by definition** | No promotion path. |

**Staging is a first-class environment, not an afterthought. PHI never lives in staging.**

## Standard — CI/CD

- **GitHub Actions for gates** (tests, lint, security scans, lockfile consistency, dependency drift).
- **Cloud Build for container builds** + push to Artifact Registry.
- **Auth from CI to GCP via Workload Identity Federation.** No SA keys committed to GitHub Secrets.

## Standard — Cloud Run service specification

Every Cloud Run service in a HIPAA-bearing project MUST set execution environment explicitly to `gen2` in its service spec. No reliance on implicit defaults.

```hcl
resource "google_cloud_run_v2_service" "x" {
  template {
    execution_environment = "EXECUTION_ENVIRONMENT_GEN2"
    # ...
  }
}
```

**Why:** Cloud Run Threat Detection (Premium SCC) only monitors services on gen2. Pinning makes coverage auditable.

**CI gate:** Any Terraform plan introducing a `google_cloud_run_v2_service` or `google_cloud_run_service` without `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"` fails the plan stage. Cloud Functions v2 are exempt (always gen2 by definition).

**Exception:** A service may use `gen1` only with a documented exception in the service's repo `README`. The exception PR must include a security reviewer.

## Standard — required gates before merge

1. Tests pass (unit + integration; end-to-end where applicable).
2. Lockfile consistency check.
3. Dependency drift advisory (non-blocking but visible).
4. Code-review agent passes.
5. QA skill check (forthcoming).
6. Security baseline scan (ZAP DAST baseline for web; SCC findings smoke test on cloud resources).
7. Human review (at least one approval).

## Standard — required gates before deploy to prod

1. All merge gates pass.
2. `terraform plan` reviewed; no unexpected destructive changes.
3. Staging tested for at least 24 hours for customer-facing projects (waivable for hotfixes with documented exception).
4. DR playbook exists for the service (per §5.6).
5. Alerting + monitoring configured per §5.4 + §5.5.
6. Rollback path documented in the service runbook.

## Standard — rollback

- Every deploy generates a versioned image. **Rollback = traffic shift to previous revision. Target: under 5 minutes from "decide to roll back" to "rolled back."**
- Database and state migrations are forward-compatible. Schema changes never break the previous app version. Migrations run independently of code deploys; back-compat holds for at least one previous app version.

## Standard — change management without a workflow tool

- **Production changes outside the CI/CD path** (manually applied `gcloud`, manual IAM grants, console clicks) **require a tracking entry in the LiLi PM system as a Decision linked to the project.** Cloud Audit Logs capture the action; the PM Decision captures the *why*.
- **Emergency changes during Sev-1 response** are allowed without prior PM entry, but a postmortem entry is required within 24 hours.

## Engineer guidance

When deploying:
1. Make sure the resource is in Terraform — no console-clicked deploys outside emergencies.
2. For Cloud Run v2 services on HIPAA-bearing projects, explicitly set `execution_environment = "EXECUTION_ENVIRONMENT_GEN2"`.
3. Run the merge gates locally before pushing (tests, lockfile, security scan).
4. Confirm staging looks healthy for 24h before prod for customer-facing services.
5. If you must `gcloud` something to prod outside CI, file a PM Decision the same day.

## Common violations

- **Cloud Run service without `execution_environment`** → add `EXECUTION_ENVIRONMENT_GEN2`.
- **`terraform apply` from a laptop, not WIF** → wire CI WIF, deploy from there.
- **Console-edited Cloud Run env vars** → roll forward via Terraform, file the PM Decision.
- **Migration that breaks rollback** → split into forward-compatible steps (add column nullable → backfill → enforce NOT NULL).

## Status (v1 vs deferred)

- **v1:** Mandatory IaC, reusable GHA workflow library, WIF for 2-3 most active repos, required gates documented, rollback target documented per service.
- **Deferred:** Centralized GHA workflow repo (`ops-gha-workflows`); full SA-key → WIF migration; org-wide CMDB.
