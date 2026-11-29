# 01 — Expense save feedback and Edit deduction follow-up — Entry and Edit

## Goal
Clear the confirmed save message automatically and let the owner add a missed same-day deduction from Edit where the cell can be safely edited.

## Track
Frontend follow-up and behavior verification. Inspect existing Edit classification before deciding whether any backend change is needed.

## What Exists
- Add displays feedback from apps/web/src/features/expenses/registration.ts in ExpenseScreen.tsx.
- ExpenseEdit.tsx shows DeductionField in structured Edit. Custom and comment recovery flows are separate.
- The existing same-day deduction review handles one link and writes only to the selected expense cell.

## What to Build
- Reproduce the two owner reports. For Edit, use a synthetic current-date Supermarket expense saved without a deduction, then reopen it and look for Duty Free. Also check the already-linked and custom formula cases to distinguish them.
- Make the confirmed "Expense saved." message disappear after a brief interval. Keep partial-save warnings, errors and unknown outcomes available. A previous timer must not dismiss newer feedback.
- Restore or clearly expose Deduct category in eligible structured Edit. Show when deduction editing is unavailable and why. Preserve custom formula text and the existing review, Back and stale-save checks.
- Record observed RED, GREEN and affected verification for each changed behavior. Check the phone layout with synthetic data.

## Acceptance Criteria
- [ ] A confirmed successful save announces feedback and the message disappears without user action or loss of the current form selections.
- [ ] Timed feedback does not clear a later warning, error, unresolved outcome or active draft.
- [ ] An eligible existing Supermarket expense can add Duty Free from Edit and reach a review that shows the referenced category and amount when available.
- [ ] Custom formula and recovery cases explain their existing limits without rewriting formulas or bypassing review.
- [ ] Focused tests capture real RED and GREEN, with synthetic phone-size verification and no real workbook test writes.

## References
- [Feature architecture](feature-architecture.md)
- [Same-day deductions](../same-day-category-deductions-checklist.md)
- [Edit feature](../expense-cell-edit-checklist.md)
- [Execution protocol](../../prompts/execution.md)
