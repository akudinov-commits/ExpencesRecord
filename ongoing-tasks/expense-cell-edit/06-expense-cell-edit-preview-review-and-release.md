# 06 — Expense cell Edit — Review Preview and release after approval

## Goal
Review Preview and release after approval.

## Track
delivery / owner verification

## What Exists
Passed implementation/integration gates, existing protected test Preview, separate real-workbook Production and user-approved release methodology.

## What to Build
- Prepare concrete branch/Preview routing/configuration and controlled owner Edit checks for approval; existing Preview alias guards must not be silently changed.
- After publication approval, push the implementation branch and verify actual GitHub checks, protected Preview, auth/security/assets/log privacy and user review on the phone against synthetic data.
- Obtain explicit merge/Production approval for this new editing behavior; earlier Add/initial release approval is not authorization to publish Edit.
- Merge/push/deploy only the approved checked commit, verify Production with nonmutating checks, record owner confirmation separately and retain completed records for human review.

## Acceptance Criteria
- [x] Exact Preview publication/routing/test setup is authorized; real expense data is not used for test edits.
- [ ] Actual checked GitHub/Preview and owner phone review pass, with structured/custom/latest-comment behavior and limitations visible.
- [x] Main merge and Production publication occur only after explicit approval of this feature and verified quality gates.
- [x] Delivery evidence identifies exact commits/runs/deployments and separates synthetic sessions, owner login and physical-phone checks; no false complete/locking/exactly-once claim.
- [x] Completed checklist/step records remain available for human review; no automatic archive or preferences scaffold.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Execute after step 05 passes its recorded acceptance checks; retain any explicit design/publication gates above.
