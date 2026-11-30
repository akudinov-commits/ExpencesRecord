# 06 — Expense Statistics — Publish to Preview for review

## Goal

Verify Statistics on the checked Preview with the isolated App Testing workbook and collect owner review on iPhone.

## Track

Preview delivery and owner review.

## What Exists

- Checked GitHub-to-Vercel Preview workflow, stable Preview URL and isolated App Testing workbook.

## What to Build

- After publication approval, verify the Preview configuration against existing synthetic totals and publish the checked feature revision to the stable Preview.
- Compare monthly and annual totals, representative chart bars and both category breakdowns to known test workbook values. Verify owner access and anonymous denial on the deployed revision.
- Share the Preview and representative periods for phone review. Record the owner’s feedback and acceptance separately from automated verification.
- Owner review requested category names on the pie itself. Show names inside slices that have space and connect remaining labels to their slices with leader lines. Keep the existing amount list. Verify crowded and narrow layouts, then publish the checked follow-up to the same approved Preview.

## Acceptance Criteria

- [ ] The exact Preview revision has passing checks and uses the isolated test workbook.
- [ ] Hosted checks verify the over-time and category views against test totals and confirm access protection.
- [ ] The checked Preview labels every positive slice. Names and connectors remain legible at iPhone widths in both themes.
- [ ] Owner review of the Preview is recorded before requesting Production approval.

## References

- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../../prompts/execution.md)
- Depends on [step 05](05-expense-statistics-category-breakdown.md)
