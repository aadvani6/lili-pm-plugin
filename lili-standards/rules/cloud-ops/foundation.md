# Cloud-ops — GCP foundation (§5.1)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.1.
**Load when:** creating a new GCP project, deciding folder placement, naming a project, or setting up billing.

## Standard

- **One Google Cloud Organization** (`lilisolutions.ai`).
- **Folder structure** (top-level under org):
  ```
  lilisolutions.ai (org)
  ├── verticals/
  │   ├── lili-md/
  │   ├── complianceiq/
  │   ├── pt-bi/
  │   ├── teletherapy/
  │   └── (one folder per active vertical)
  ├── internal-tools/
  │   ├── lili-observatory
  │   ├── lili-code-review-agent
  │   ├── lilipm
  │   └── lili-internal-production
  ├── shared-services/
  │   └── lili-backups
  ├── sandbox/    (test + Gemini auto-projects, hard-cap budget)
  └── legacy/     (projects scheduled for deletion, soft-stage)
  ```
- **Project naming convention:** `lili-{vertical}-{service}-{env?}` for new projects (e.g., `lili-md-ecw-automation-prod`). Existing projects with random suffixes are grandfathered; renaming is destructive (re-IAM, re-billing, re-everything) and is performed only when a project is rebuilt for other reasons.
- **Billing:** one billing account per vertical for production projects + one shared `sandbox-billing` account for the sandbox folder. All billing accounts renamed from "My Billing Account N" to descriptive names. At least two principals hold `roles/billing.admin` (via the `lili-billing-admins@` group) — no single-point-of-bottleneck.

## Engineer guidance

When creating a new project:
1. Pick the folder by **vertical** first (`verticals/lili-md/`), `internal-tools/` (engineering platform), or `sandbox/` (test/throwaway).
2. Use the naming convention. Do NOT include client / patient / employee names — see "no client names in tech artifacts" rule.
3. Attach to the correct billing account. New projects in `verticals/lili-md/` go on the `BA-MD-*` billing account.
4. Don't create projects outside the folder structure — the daily Cloud Asset Inventory diff alerts on rogue projects.

## Common violations

- **Project at org root** (not under any folder) → Move into the appropriate folder.
- **Old naming style** (`my-project-12345`, `dr-yee-test`) → grandfathered; rename only on rebuild.
- **Single billing.admin** → add second to the `lili-billing-admins@` group.

## Status (v1 vs deferred)

- **v1:** folder creation, project adoption into folders, billing rename, second billing.admin, naming convention published.
- **Deferred:** migrating non-conforming names (destructive — only on rebuild).
