# 02 — Amount display — Two decimal places

## Goal

Use a consistent two-decimal monetary display across Statistics and expense entry and editing, with exact amounts preserved during entry and saving.

## Track

Frontend presentation.

## What Exists

- Statistics, Add, Edit, review and recorded-expense views format amounts in several places, including displayed strings with extra precision.
- `apps/web/src/ui/AmountInput.tsx` provides grouped editing and preserves typed decimal digits.
- Existing application values and formula strings carry the precision used in write validation and saving.

## What to Build

- Use one display convention for amounts in chart labels and details, Statistics lists and totals, Add/Edit current and monthly values, deductions, amount stacks, and review and changed-cell states.
- Format only readable monetary amounts. Keep inputs, raw formula text, messages without amounts and backend values separate from formatting.

## Acceptance Criteria

- [ ] Fixture tests render large, signed, zero and higher-precision amounts with exactly two decimals and preserve the unavailable state.
- [ ] Statistics uses unrounded values for chart geometry and sorting, including values that display identically after rounding.
- [ ] Add and Edit tests verify original digits survive input, reviews and save payloads, and existing grouped input and custom formula text still work.
- [ ] Focused RED → GREEN → refactor evidence is recorded in checklist Notes.

## References

- [Frontend recipe](../../docs/methodology/react-ui.md)
- [Prior amount input behavior](../archive/expense-amount-formatting-checklist.md)
- [Execution protocol](../../prompts/execution.md)
