# Cloud-ops — Backups and disaster recovery (§5.6)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.6.
**Load when:** designing backup strategy for a new service, writing the service's DR playbook, configuring Firestore exports, working with `lili-backups` project, or running a restore drill.

## Standard — RPO/RTO classes

| Class | RPO | RTO | What it applies to |
|---|---|---|---|
| **Critical** | ≤1 hour | ≤4 hours | Customer-facing PHI-bearing data (clinic records, eligibility verifications, patient demographics) |
| **Standard** | ≤24 hours | ≤72 hours | Internal operational data (Observatory snapshots, audit logs, scheduled job state) |
| **Non-critical** | ≤7 days | best-effort | Sandbox, dev, demo data |

## Standard — backup cadence by service type

| Service | Backup mechanism | Cadence | Retention |
|---|---|---|---|
| **Firestore (Critical)** | Scheduled exports via `gcloud firestore export` + native scheduled backups | Daily by default; hourly only if RPO ≤1h is justified per service. Daily full export to `lili-backups` project. | 30d hot; 1y archive |
| **Firestore (Standard)** | Scheduled exports | Daily | 30d |
| **BigQuery** | Time-travel (built-in 7-day, free under logical billing) + table/dataset snapshots; under physical billing for HIPAA audit datasets, set `max_time_travel_hours = 48`. | Real-time time-travel; daily snapshots for Critical HIPAA-bearing datasets | 30d hot; 7y archive (HIPAA-bearing audit datasets only) |
| **Cloud SQL** | PITR + automated backups | Built-in continuous + daily snapshot | 30d hot |
| **Secret Manager** | Native versioning (no separate export; HIPAA-eligible service) | n/a | Native — keep current + previous version pinned |
| **GCS data buckets** | Object versioning + cross-region replication for Critical tier only | Real-time | per-bucket retention; non-current TTL 90d |
| **Cloud Logging audit logs (HIPAA-bearing)** | Three-tier architecture (see audit-log architecture below) | Continuous | 30d / 365d / 7y by tier |

## Audit-log architecture (HIPAA-bearing — mandated standard)

```
                    ┌──── Sink A → audit-warm bucket (365d, queryable)
Org-level filter ───┤                ├── Log Analytics SQL (free)
(all cloudaudit/*)  │                └── Linked BigQuery dataset ($0 storage)
                    └──── Sink B → lili-audit-archive-prod GCS bucket
                                     (Archive class + Bucket Lock 7y, CMEK)

Each project: _Required (Admin Activity, 400d free, immutable)
              _Default  (other logs, 30d default)
```

Sinks use `include_children = true` at org level — every new project is automatically covered. **Data Access logs MUST be explicitly enabled per HIPAA-bearing project** for Firestore, BigQuery, Cloud Storage, Healthcare API, and Secret Manager.

## Audit retrieval runbook

- For events within the last 365 days → query the `audit-warm` bucket via Log Analytics (free) or the linked BQ dataset (standard BQ query cost, typically cents).
- For events older than 365 days → trigger a Cloud Run job with `START_DATE` + `END_DATE` env vars → BigQuery `LOAD` from `gs://lili-audit-archive-prod/archive/YYYY-MM/*.json.gz` into a transient table → query via BQ Studio → 30-day TTL auto-deletes.

Retrieval cost: ~$0.05/GiB × bytes pulled. Latency: minutes.

**Prerequisite: Data Access audit logs are OFF by default in GCP.** Without enabling them, the warm bucket and archive will only capture Admin Activity events — *who changed what config*, not *who read or wrote PHI*. Enablement is action P0-1 in §9.

## Standard — restore testing

- **Quarterly tabletop** per Critical-tier service.
- **Annual full-restore drill** per Critical-tier service: take a real backup, restore to a clean dev project, verify data integrity. Document the drill, time it, file the result in `ops/dr-drills/{service}-{date}.md`.
- Standard-tier: annual tabletop only.
- Non-critical: no required testing.

## Standard — DR playbook required per prod service

Every prod service has a `docs/disaster-recovery.md` following the org template. The template covers (at minimum):

| Scenario | Per-service answer |
|---|---|
| Single-instance failure (Cloud Run instance crash) | Auto-recovers (Cloud Run handles); document expected behavior |
| Service redeploy needed (code rollback) | Rollback path, time estimate |
| Data store failure (Firestore corruption / BigQuery dataset loss) | Restore from backup; estimate; data-loss bound |
| Secret Manager loss | Re-mint from upstream; estimate |
| Service-account compromise | Revocation runbook; rotation; new SA; estimate |
| Full project loss (catastrophic) | Adopt-into-folder + Terraform-replay; estimate per RTO class |
| On-prem dependency loss | Per-app — only the LiLi MD vertical has runners today |

Each scenario has a numbered playbook step list, expected restore time, who is the first responder, and a test cadence.

## Standard — backup project isolation

The `lili-backups` GCP project is the canonical destination for cross-app backups:
- IAM bound to `lili-cloud-admins@` only — no per-app SA can read other apps' backups.
- Object Lock / Bucket Lock enforced (WORM) for audit log + HIPAA-bearing service backups.
- No outbound network access (egress denied via VPC SC).

## Engineer guidance

When designing backups:
1. Classify the data first (Critical / Standard / Non-critical). PHI-bearing = Critical by default.
2. Pick the mechanism from the table above for your service type.
3. Confirm backup destination is `lili-backups` for Critical-tier.
4. Write the DR playbook in `docs/disaster-recovery.md` BEFORE going to prod.
5. Schedule the first tabletop within 90 days of go-live.

## Common violations

- **HIPAA-bearing Firestore without daily scheduled exports** → wire export job + sink to `lili-backups`.
- **`docs/disaster-recovery.md` missing** → required prerequisite for prod deploy gates.
- **No quarterly tabletop on file** → schedule one; document in `ops/dr-drills/`.
- **Data Access audit logs not enabled** on HIPAA-bearing project → enable per §5.6 prerequisite.

## Status (v1 vs deferred)

- **v1:** RPO/RTO classes defined; backup cadence per service type codified; DR template established; quarterly tabletop schedule starts; `lili-backups` project Object Lock applied.
- **Deferred:** Annual full-restore drills (start Q3 2026 after services have real backups for ≥3 months); cross-region failover for Critical tier.
