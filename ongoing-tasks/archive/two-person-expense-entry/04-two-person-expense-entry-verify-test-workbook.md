# 04 — Two-person expense entry — Verify against the test workbook

## Goal

Verify that access and conflict recovery work together before replacing the live OAuth client.

## Track

Integration, Preview and regression verification.

## What Exists

- The test workbook and the [checked Preview process](../../../adr/004-vercel-and-portability.md) provide isolated verification.
- The repo's npm run check runs type, lint, suite, import boundary and build checks.

## What to Build

- Exercise two allowed identities with the test workbook and verify a third identity is denied. Record which identity checks use fixtures and which use real Google authorization.
- Test a change from the other session and a direct Sheets change before confirmation using approved test fixtures. Include Add, Edit, a second conflict and an ambiguous outcome.
- Verify the actual test workbook formulas and calculated amounts after the test. Run the full check and record Preview evidence after the authorized deployment.

## Acceptance Criteria

- [ ] Both authorized sessions use the intended test workbook and a third identity cannot read or write it through the app.
- [ ] Existing terms and the confirmed addition survive in the test cell, with manual edits visible in the refreshed review.
- [ ] Repeated changes and uncertain write outcomes avoid an unreviewed or blind repeat write.
- [ ] npm run check passes and the exact checked Preview deployment and integration results are recorded before Production is considered.

## References

- [Step 03](./03-two-person-expense-entry-review-changed-cell.md)
- [Production and iPhone runbook](../../../docs/production-and-iphone.md)
- [Execution protocol](../../../prompts/execution.md)
