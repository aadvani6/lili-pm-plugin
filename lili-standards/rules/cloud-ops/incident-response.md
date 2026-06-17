# Cloud-ops — Incident response (§5.9)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.9.
**Load when:** responding to an incident, writing a postmortem, classifying severity, or setting up an incident channel.

## Standard — severity definitions

| Sev | Definition | Examples |
|---|---|---|
| **Sev-1** | Customer-facing outage; data loss; security breach; PHI exposure | Service down for >15 min; SA key leaked; audit log shows unauthorized access |
| **Sev-2** | Customer impact possible; partial degradation | Single tenant blocked; latency p99 SLO breach >30 min |
| **Sev-3** | Internal-only impact | Internal tool degraded; CI broken |

## Standard — first-responder model

(No traditional pager rotation given current team size.)

- **Default first-responder:** cloud-ops lead.
- **Secondary:** the service owner (per `owner` label on the impacted resource).
- **Escalation:** executive for Sev-1 incidents that require business decisions (e.g., notify a customer; pause a vertical).
- **All sevs trigger an incident channel** (group chat + a thread in the PM system).
- **Resolutions postmortem'd** within 24 hours for Sev-1, 7 days for Sev-2.

## Standard — postmortem template

- **What happened** (timeline, scoped to user impact)
- **Why it happened** (root cause; the "5 whys" up the chain)
- **What was done** (intervention timeline)
- **What will change** (action items with owners + dates)
- **Was the alerting + monitoring + DR adequate?** (Self-audit; if no, action item)

**Postmortems are blameless.** Stored in `ops/postmortems/{date}-{service}-{summary}.md`.

## Engineer guidance

When responding to an incident:
1. Declare the sev within 5 minutes. If you can't decide between Sev-1 and Sev-2, assume Sev-1.
2. Start the incident channel immediately. Drop a timestamped first entry.
3. Loop in the service owner (per `owner` label).
4. For Sev-1: ping the cloud-ops lead + escalate to exec if the impact is customer-facing or PHI-related.
5. Document the timeline AS you go — easier than reconstructing later. Use the postmortem template's structure.
6. After resolution: file the postmortem in `ops/postmortems/` within 24h (Sev-1) or 7d (Sev-2).

## Common violations

- **Sev-1 without an incident channel** → start one retrospectively; flag in postmortem.
- **Sev-1 without a postmortem in 24h** → P1 alert fires.
- **Postmortem with blame** → re-edit blamelessly; root cause is process / system, not a person.
- **Action items without owners + dates** → assign before closing.

## Checker

- Sev-1 alert auto-creates an incident in the PM system (when integration ships).
- Postmortem completion tracked: Sev-1 without a postmortem in 24h fires P1.

## Status (v1 vs deferred)

- **v1:** Sev definitions; first-responder model; postmortem template; incident channel.
- **Deferred:** Auto-create-incident integration with LiLi PM; on-call rotation when team grows.
