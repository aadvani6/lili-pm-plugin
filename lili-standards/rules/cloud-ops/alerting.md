# Cloud-ops — Alerting (§5.5)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.5.
**Load when:** creating Cloud Monitoring alert policies, deciding severity/tier, wiring runbooks.

## Standard — three tiers

| Tier | Definition | Channel (v1) | Response time |
|---|---|---|---|
| **P0 — customer-facing** | Customer-facing impact, unrecoverable without human action (service down, data loss in progress, PHI exposure) | Email + Google Chat to `cloud-alerts@lilisolutions.ai` | Under 15 min ack |
| **P1 — operational** | Service degraded, recoverable, customer impact possible if not addressed in business hours (elevated error rate, latency SLO breach, single tenant blocked) | Email + Google Chat to `cloud-alerts@` | Same business day |
| **P2 — digest** | Trend signals, capacity, drift advisories (cost trending up, dependency-drift advisory, certificate near-expiry) | Daily / weekly email digest | When convenient |

## Standard — every alert has

1. A severity tier.
2. A documented runbook link.
3. A service owner (group, not individual).
4. A "what would make this NOT fire" condition baked into the description.
5. An auto-resolution path (the alert closes itself when the condition clears).

## Standard — required alerts per prod service

| Alert | Tier | Threshold |
|---|---|---|
| Service down (no successful requests in 5 min during business hours) | P0 | >5 min downtime |
| Error rate >5% over 10 min window | P1 | configurable per service |
| p99 latency >2× baseline over 10 min | P1 | configurable per service |
| HIPAA Audit Log: anomalous Data Access pattern | P0 | SCC custom finding |
| Budget at 80% of monthly target | P2 | per-project budget × 0.80 |
| Budget at 100% of monthly target | P1 | per-project budget × 1.00 |
| Budget at 150% (hard cap) | P0 | sandbox: hard kill; prod: page on-call |
| Dependency drift advisory | P2 | weekly digest |
| Lockfile drift (CI) | P1 | blocks merge |
| Cert near-expiry (<30 days) | P2 | weekly email until <14 days, then P1 |
| Cross-project IAM change | P1 | SCC custom finding |
| New SA key created | P0 | violates §5.2 SA-key prohibition |

## Standard — alert routing

- **v1:** alerts route to `cloud-alerts@lilisolutions.ai` Workspace group via email + Google Chat (Cloud Monitoring supports Chat as a native notification channel).
- **v2:** integrate with the LiLi app notification system (additive — does not replace email/Chat).
- **v3:** differentiated routing per vertical when the team grows.

## Engineer guidance

When adding a new alert:
1. Pick the tier first. If you can't decide P0 vs P1, ask: *"Does it require action in the next 15 min, or can it wait till business hours?"*
2. Write the alert policy in Terraform — no console-clicked alerts.
3. Include a runbook URL in the description (CI gate enforces this).
4. Set the documentation to include the "NOT fire" condition: *"This alert auto-resolves when error rate drops below 1% for 5 minutes."*
5. Bind to `cloud-alerts@` group, not an individual.

## Common violations

- **Alert without runbook URL in description** → CI fails the Terraform plan.
- **Alert bound to `user:alice@`** → bind to `cloud-alerts@` group.
- **More than 5 P0s/week on a single service** → either alert is too noisy, or the service is unhealthy. Trigger an SLO review.
- **Manually created alert in the Cloud Monitoring console** → re-create in Terraform; delete the console one.

## Checker

- Every alert policy is defined in Terraform. CI gate fails if a `google_monitoring_alert_policy` lacks a runbook link in its description.
- Alert firing volume tracked weekly: more than 5 P0s/week on a single service indicates the alert is too noisy or the service is unhealthy — SLO review trigger.

## Status (v1 vs deferred)

- **v1:** Required alert set per Cloud Run service codified; runbook link mandatory; routing via shared `cloud-alerts@` group over email + Google Chat.
- **Deferred:** LiLi app notification integration; per-vertical routing.
