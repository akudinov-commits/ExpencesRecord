# 06 — Annual workbook 2027 setup — Verification and checked delivery

## Goal
Verify the annual configuration end to end, publish isolated Preview for review and activate January 2027 in Production after approval.

## Track
Quality, configuration and release.

## What Exists
- Existing checked GitHub Foundation pipeline, stable Preview URL, separate Household Production and Personal testing configuration, semantic release versioning, and rollback procedure.
- Accepted audit, corrections, independently reconciled sums, verified rate updates and validated 2027 mapping from steps 01–05.

## What to Build
- Run necessary full app checks for affected code/configuration with recorded TDD evidence and scope audit; verify unit/integration and synthetic year-boundary scenarios. Prepare version 2.5.0 for backward-compatible new annual workbook availability, confirm release policy at execution and two-sentence About summary.
- Verify Preview with isolated 2027 test mapping and 2026 historical synthetic mapping; no real expense test writes. After explicit Preview approval, transfer stable alias guard under TDD, push exact source, verify actual checks and hosted session/route protections; owner reviews date/January and Statistics behavior.
- After explicit Production approval, preserve existing private map values and rollback deployment, install only validated 2027 year/month and statistics definitions with 2026 retained, merge and check exact main, stage release with actual publication date, verify staged/live app and protected read-only owner/household access to historical 2026 and January 2027. No real expense fixture writes. Reconcile app displayed values with audited workbook sources.
- Record actual deployment evidence, version/date, remaining phone review and safe merged-branch cleanup. Update current production setup record (January 2027 supported, later months configured individually).

## Acceptance Criteria
- [x] Required local and exact GitHub checks pass; protected isolated Preview verifies Dec 2026/Jan 2027 routing, safe Add/Edit and Month view/comments, totals/category/month/year and CHF statistics.
- [x] Owner approves reviewed Preview and Production activation; exact staged/live release and private 2027 configuration verified, 2026 remains accessible, unconfigured months handled safely, both account access policy intact, prior deployment retained.
- [x] Actual Production read-only outputs match corrected January sources, version/date recorded, no real financial test writes, branch merged/pushed and cleaned according to trunk-based workflow.

## References
- [Step 05](05-annual-workbook-2027-setup-configuration.md)
- [Execution protocol](../../prompts/execution.md)
- [Production release](../../docs/production-and-iphone.md)
- [Branch lifecycle](../../docs/methodology/task-workflow.md#branch-lifecycle)

## Production environment capacity recovery

Vercel's 64 KB aggregate environment limit prevents the expanded plaintext map and statistics settings from coexisting. Preserve exact worksheet bindings through a compact private mapping representation, `gzip:` followed by canonical unpadded base64url of the same UTF-8 JSON. Existing plaintext JSON remains supported. Bootstrap decodes using bounded built-in Node gzip support and applies the existing schema validation; malformed/oversized input fails with the same private-safe mapping error. Require RED/GREEN equivalence and rejection tests, full checked main and Preview compatibility, and byte-identical decoded candidate proof before updating Production and staging the new release. No financial writes or auth/layer changes.
