# Cloud-ops — Monitoring and observability (§5.4)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.4.
**Load when:** adding logging, metrics, or tracing to a service; deciding what to log; setting up dashboards.

## Standard — required signals every prod service emits

| Signal | What | Where it goes |
|---|---|---|
| **Structured logs** | JSON-formatted, with required fields (`severity`, `service.name`, `service.version`, `trace_id`, `span_id`, `tenant_id` if applicable, `request_id`) | Cloud Logging |
| **Metrics** | Standard Cloud Run / Cloud Functions / Firestore / BigQuery / Pub/Sub metrics (latency p50/p95/p99, error rate, throughput, saturation) | Cloud Monitoring |
| **Traces** | OpenTelemetry-compatible (OTLP). Workflow events at workflow boundaries. | Cloud Trace |
| **Lifeline + KPI events** | Per the cross-project observability platform contract | Observatory's Firestore (cross-project write) |
| **Audit log** | Cloud Audit Logs (Admin Activity always-on; Data Access for HIPAA-bearing services) | Cloud Logging → BigQuery + GCS WORM |

## Standard — log retention

- **Cloud Logging hot retention: 30 days** (default).
- **BigQuery linked dataset** on audit-warm bucket: **365 days**.
- **GCS Archive bucket, Bucket-Locked: 7 years** for HIPAA-bearing services.

## Standard — required structured-log fields

```json
{
  "severity": "INFO|WARN|ERROR|...",
  "service.name": "lili-ecw-automation",
  "service.version": "v0.5",
  "service.env": "prod|staging|sandbox",
  "vertical": "lili-md",
  "trace_id": "...",
  "span_id": "...",
  "tenant_id": "<slug>",
  "request_id": "...",
  "msg": "..."
}
```

**PHI must NEVER appear in any log field.** A redaction wrapper at logger init time is required for HIPAA-bearing services. A shared library is extracted from existing app implementations as a v1 deliverable.

## Standard — dashboards

- Each prod service has a Cloud Monitoring dashboard with top-line health (request rate, error rate, p99 latency), saturation (CPU, memory, instance count), and per-tenant KPI rollup where available.
- The cross-project observability platform is the operator's single pane of glass across verticals.

## Engineer guidance

When adding logging to a service:
1. Use a structured logger (Python: `structlog` / Cloud Logging client; JS: `pino` / `functions.logger`).
2. Always include the required fields above. Set them once at logger init for the service.
3. NEVER interpolate PHI into a log message. Use a closed allow-list of fields you log.
4. For HIPAA-bearing services, wrap the logger with a redaction layer before first use.
5. Add a Cloud Trace span at every external call (DB, HTTP, RPC).
6. Wire metrics via the default Cloud Run / Functions exporter; supplement with custom metrics only when you need them for an SLO or alert.

## Common violations

- **`logger.info("user %s requested %s", email, action)`** — `email` is PHI/PII. Use `user_id` instead, or hash.
- **`console.log` in a Cloud Function** → use `functions.logger.info` with structured context (per Firebase LOG001).
- **Service in HIPAA-bearing project without the redaction wrapper** → wire it before first call.
- **Cloud Run service without Cloud Trace enabled** → enable via Terraform; daily inventory will flag.

## Checker

- **CI gate:** log lines passing through the wrapper are sampled in test suites; PHI patterns (SSN, DOB-like, common name patterns) cause CI failure.
- **Observability platform's poller** verifies every registered service emits a valid lifeline document at expected cadence; missing = alert.
- **Cloud Asset Inventory daily check:** every prod Cloud Run service has Cloud Trace enabled.

## Status (v1 vs deferred)

- **v1:** Required log fields documented; PHI redaction wrapper extracted into a shared library; observability platform Phase 2 onboarding skill enforces emission.
- **Deferred:** Centralized SLO definitions per service; cross-vertical aggregation dashboards.
