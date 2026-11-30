# 01 — Expense save feedback and Edit deduction follow-up — Reproduce the save feedback and Edit findings

## Goal

Capture the current behavior with synthetic data and identify the condition that controls deduction availability in Edit.

## Track

Frontend and application discovery.

## What Exists

- The Add registration flow stores feedback and renders it in ExpenseScreen.
- Edit loads the saved cell and uses the application classifier plus the same-date category context to display the deduction control.

## What to Build

- Observe a fully confirmed Add success through the interval in which its message should clear.
- Feed a Supermarket cell saved without a deduction through the existing Add and Edit paths using synthetic state. Check Duty Free (алкоголь) on the same date, a cell with an existing deduction, and a cell that requires custom formula editing.
- Record the observed behavior and whether the Edit symptom comes from picker position, context availability, or formula classification. Use the reported screenshot as Add-screen evidence.

## Acceptance Criteria

- [ ] Reproduction records identify the feedback lifecycle and show which Edit case exposes, disables, or hides the picker.
- [ ] Evidence distinguishes the synthetic observation from the owner's original Edit report.
- [ ] The findings identify the smallest correction within the approved scope.

## References

- [Feature architecture](feature-architecture.md)
- [Edit feature](../expense-cell-edit-checklist.md)
- [Same-day deductions](../same-day-category-deductions-checklist.md)
- [Execution protocol](../../prompts/execution.md)
