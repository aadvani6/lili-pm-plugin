# Cloud-ops — Compliance: HIPAA + HITRUST (§5.7)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.7.
**Load when:** designing a service that handles PHI / ePHI, choosing GCP services for a HIPAA-bearing project, scoping pen tests, or planning retention.

## Posture

**Pre-certification.** No formal control-ID mapping in v1. Standards are HIPAA-aligned by construction; mapping is a v3 deliverable when an auditor is engaged.

## Standard — HIPAA-aligned baseline

- **Only services on Google's [HIPAA-compliant products list](https://cloud.google.com/security/compliance/hipaa-compliance) used for ePHI.** Org Policy `gcp.restrictNonAllowlistedServices` enforces this for HIPAA-bearing projects.
- **Business Associate Agreement (BAA) with Google in place at the org level** — confirmed and filed.
- **ePHI never leaves Critical-tier projects' VPC SC perimeter.** Cross-project writes (e.g., observability ingestion) carry derived metrics and slugs, never raw PHI fields.
- **Per-tenant data isolation via separate BigQuery datasets.**
- **Audit logs retained per §5.6** in WORM GCS bucket.
- **All employees handling ePHI sign HIPAA training acknowledgment annually.**

## Retention requirement

HIPAA Security Rule (45 CFR §164.316(b)(2)) requires **6 years of retention** for security-rule documentation. LiLi defaults to **7 years** as a conservative buffer covering state-law extensions (CA, FL, NJ, MA, NY may exceed 6 years). Audit logs must be retrievable, not online — tiered hot/warm/cold with WORM archive is fully compliant.

## Standard — vulnerability management

- **Continuous scanning:** Dependabot on every repo. Mandate enabled.
- **Semi-annual deeper scan:** Snyk + ZAP DAST baseline.
- **Ad-hoc scans before any release** that touches ePHI flow.
- **Findings triaged within SLA:** Critical 24h, High 7d, Medium 30d, Low next sprint.

## Standard — penetration testing

- **Scope: per project, not org-wide.** Each prod project owns its own pen-test cadence and scope.
- **Annual cadence minimum** per project.
- **v1 internal-led; v2 external auditor** when budget allows.
- Non-prod tested as part of the app's own QA.

## Engineer guidance

When designing a HIPAA-bearing service:
1. Confirm every GCP service you plan to use is on Google's HIPAA-compliant products list. Cloud Run, Cloud Functions v2, Firestore, BigQuery, Secret Manager, Pub/Sub, Cloud Storage, Cloud SQL — all HIPAA-eligible. Vertex AI Generative — check the eligibility page carefully (some sub-products may not be in scope).
2. Cross-project writes: derived/aggregated data only. No raw PHI fields leave the perimeter.
3. Per-tenant BigQuery datasets if you're storing PHI in BQ. One dataset per tenant for isolation.
4. Audit logs: enable Data Access audit logs for Firestore, BigQuery, Cloud Storage, Healthcare API, Secret Manager (per §5.6). Not enabled by default.
5. Annual HIPAA training acknowledgment is required for anyone handling ePHI.
6. Schedule a pen test before going to prod; budget for annual repeat.

## Common violations

- **Using a non-HIPAA-eligible service for PHI** (e.g., a non-Google AI API without a BAA) → fail the design review.
- **Raw PHI fields in a cross-project log/event** → redact at source; observability writes only derived metrics + slugs.
- **Tenant data mixed in one BQ dataset** → split into per-tenant datasets.
- **Data Access audit logs not enabled** on a HIPAA-bearing project → enable; this is the prerequisite for §5.6's WORM archive to actually capture PHI access.

## Checker

- Dependabot enablement check (CI gate when a new repo is created).
- Org Policy denies non-HIPAA-allowlisted services in HIPAA-bearing folders.
- Quarterly compliance review: open findings count, training acknowledgment count, tabletop completion.

## Status (v1 vs deferred)

- **v1:** HIPAA-allowlist Org Policy; BAA confirmed; Dependabot mandate; vulnerability triage SLA; pen-test scope confirmed; HIPAA training acknowledgment process.
- **Deferred:** HITRUST control-ID mapping; external pen test; SOC 2.
