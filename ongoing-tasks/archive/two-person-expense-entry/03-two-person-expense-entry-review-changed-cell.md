# 03 — Two-person expense entry — Show and review a changed cell

## Goal

Let either person recover their Add or Edit draft when the workbook cell changes before a save.

## Track

Backend save review and frontend interaction.

## What Exists

- [Add](../../../apps/api/src/application/expense-registration.ts) and [Edit](../../../apps/api/src/application/expense-cell-edit.ts) already detect changes before a write.
- The [Add workflow](../../../apps/web/src/features/expenses/registration.ts) invalidates the draft context on a conflict. The [Edit workflow](../../../apps/web/src/features/expense-edit/useExpenseEdit.ts) can load a new snapshot.

## What to Build

- On a conflict, retain the draft and show the currently selected cell's latest formula or plain value and Sheets-calculated amount through the protected review flow.
- On Add, show a refreshed proposal built on that current formula, then save it only after explicit confirmation and a further successful recheck. On Edit, let the user reapply the intended edits to the latest snapshot and review the replacement.
- Repeat the review when the cell changes again. Use existing protections for unsupported formulas, FX, deductions, comments and ambiguous write outcomes.

## Acceptance Criteria

- [ ] Focused API and UI tests show that the first conflicted attempt writes nothing, preserves the draft and displays the latest cell.
- [ ] A confirmed Add on the refreshed version keeps the existing terms and appends the draft amount. A second change requires a new review.
- [ ] Edit presents the latest snapshot and requires review of the reapplied replacement. Back or cancel leaves the cell alone.
- [ ] Regression tests cover unchanged saves, manual changes to or from empty cells, formula and FX preservation, and uncertain write outcomes.
- [ ] Record focused RED, GREEN and post-refactor results before closing the step.

## References

- [Step 02](./02-two-person-expense-entry-authorize-two-accounts.md)
- [Save and retry policy](../../../adr/007-expense-preview-and-write-limits.md)
- [Edit policy](../../../adr/008-expense-cell-edit.md)
- [Execution protocol](../../../prompts/execution.md)
