---
name: kpis
description: Define and track KPIs in LiLi PM — declare a KPI (direction, thresholds, cadence), log signal readings, and check its Red/Amber/Green status. KPIs measure ongoing performance (distinct from OKRs, which measure progress toward goals). Use when the user says "define a KPI", "log a metric reading", "how's my KPI doing", "check KPI status", or similar.
---

# KPIs

KPIs measure how a business system is **performing** over time — distinct from
OKRs (which track progress toward a goal). A KPI has a direction, thresholds, and
a reading cadence; its status is Red / Amber / Green.

## Declaring a KPI

`pm-kpi.declare_kpi` — register the metric. Confirm with the user:
- **Direction** — higher-is-better, lower-is-better, or in-range.
- **Thresholds** — the boundaries between Green / Amber / Red.
- **Cadence** — how often a reading is expected.
- **Level** — a raw ground-truth metric, or a derived one (an average, sum,
  ratio, rolling figure, etc.).

## Logging readings

`pm-kpi.capture_signal` — add a data point. Readings are only ever added, never
overwritten, so the history stays intact.

## Checking status

`pm-kpi.get_status` — returns the definition, the latest reading, and the
computed Red/Amber/Green bucket (calculated fresh against the current thresholds).

A Red reading, or a missed expected reading, raises an alert automatically — the
delivery of that alert is handled by notifications, not here.

Confirm the metric before logging, and report the reading plus the resulting
status.
