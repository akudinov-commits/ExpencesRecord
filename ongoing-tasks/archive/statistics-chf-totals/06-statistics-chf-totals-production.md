# 06 — Statistics in CHF — Release to Production and close

## Goal

Make the approved CHF totals, annual CHF categories and receipt icon available from the Production app.

## Track

Production configuration, delivery and feature closure.

## What Exists

The combined feature passed the checked Preview and read-only hosted verification against App Testing. The existing Production app reads the real 2026 workbook through owner-only access.

## What to Build

- Record the owner approval, merge the checked revision to main without unrelated changes, push and verify the main checks.
- Update only the existing Production Statistics Secret with the verified 2026 CHF month totals, annual headline and breakdown, and the year category rate. Preserve the existing KZT ranges and all other deployment settings. Keep both workbooks read-only.
- Deploy a clean export of checked main to the existing Production domain. Verify exact source, health, login and authorization, December expense context, the chart and CHF source values, and the served receipt assets.
- Archive the completed record after delivery checks. Remove only the merged feature branch according to the trunk workflow.

## Acceptance Criteria

- [ ] The exact checked main revision serves Production and the test Preview remains separate.
- [ ] Production values match the verified existing workbook sources and the receipt icons match the checked PNG files.
- [ ] The completed feature is archived and branch cleanup is verified.

## References

- [Feature architecture](feature-architecture.md)
- [Production guide](../../../docs/production-and-iphone.md)
- [Trunk workflow](../../../docs/methodology/task-workflow.md#branch-lifecycle)
