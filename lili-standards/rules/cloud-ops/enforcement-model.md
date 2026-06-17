# Cloud-ops — Standards enforcement model (§5.11)

**Source:** `lili-cloud-ops/ops/cloud-ops-standards-plan.md` §5.11.
**Load when:** asking *"how is this standard actually enforced?"* — or designing a new standard / checker.

## Principle

**Standards are worthless if no one checks them.** Each standard must name its checker. A standard without a checker is downgraded to guidance — not enforced, not assumed to be followed.

## Layered enforcement

| Layer | What it catches | Tooling |
|---|---|---|
| **Pre-commit hooks** | Format / lint / quick checks | Per-repo (lefthook / husky) |
| **CI on PR** | Tests, lockfile consistency, dependency drift, security scans, code review | GitHub Actions |
| **Code-review agent** | Coding standards | `lili-code-review-agent` |
| **QA skill** | Test plans + auto-generated tests at PRD time | Forthcoming |
| **CI on merge** | Build, sign, push to Artifact Registry | GitHub Actions + Cloud Build |
| **Pre-deploy** | `terraform plan` review; staging tested | Manual (v1); skill-driven (v2) |
| **Org Policy** | Hard guardrails (allowed services, allowed regions, no SA keys, required labels) | GCP Org Policy |
| **Asset Inventory drift detection** | Resources that don't match standards (no labels, public buckets, wrong region) | Cloud Asset Inventory + custom Cloud Function |
| **Security Command Center** | Misconfigurations, vulnerabilities, anomalies | SCC Premium (project-level, HIPAA projects) |
| **Observability platform** | Runtime drift (KPI collapse, missing lifeline, alert volume) | LiLi Observatory |
| **Audit log monitoring** | After-the-fact: who did what when | Cloud Logging → BigQuery + alerting |

## Engineer guidance

When proposing a new standard or rule:
1. Name the checker before the standard ships. "We'll figure out enforcement later" = guidance, not standard.
2. Pick the lowest layer that catches it. Pre-commit > CI > Org Policy > Asset Inventory > audit log. Earlier feedback = cheaper to fix.
3. If multiple layers can catch the same issue, pick the one that minimizes false positives at the developer's keyboard.

When reading a finding in the cloud-ops chat from an enforcement layer:
1. Identify which checker fired (label / source field in the alert).
2. Cross-reference §5.X to confirm the standard it's enforcing.
3. Decide: fix the violation, or file an exception PR with a documented reason.

## Quarterly review

Every standard in this document is reviewed quarterly: does it still have a named checker? Is the checker still wired? If no, the standard is either re-wired or cut.

## Common violations of the enforcement model itself

- **Standard added to the plan doc without a checker** → demote to "guidance"; flag for the next quarterly review.
- **Checker exists but is silently failing** (no findings in 30 days when there should be) → audit the checker.
- **Manual exception with no expiry date** → set an expiry; review at expiry.
