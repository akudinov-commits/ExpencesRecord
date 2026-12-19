# 03 — Expense overview — Multiple category selection

## Goal
Allow temporary selection of multiple category columns, starting with the phone's favorite categories.

## Track
Frontend.

## What Exists
- Existing `apps/web/src/features/options/preferenceStorage.ts`, `ExpensePreferences.tsx` and `apps/web/src/ui/pickers.tsx`.
- Approved typed monthly catalog/client from step 02 and existing shared Field/Notice/Button styles.

## What to Build
- Seed selected category IDs from stored favorite IDs, filtered against the available month catalog, in saved order.
- Create a reusable generic checkbox dropdown UI component taking labeled choices, optional decorative icons, selected values and change callback. Use it for the overview with category artwork/labels, allowing categories to be added and removed. Preserve valid choices in the current overview session and reconcile changes to the selected month.
- Show an empty selection with an obvious selection action when there are no favorites. Handle unavailable favorites and stale IDs without phantom columns. Keep changes local to overview state, independent of Settings favorites and Add preference modes.

## Acceptance Criteria
- [ ] Favorite categories alone display initially, in configured preference order; no favorites yields an empty grid.
- [ ] Multiple available categories can be selected or removed; order remains predictable.
- [ ] Unknown/unavailable categories are handled clearly, no duplicate columns, and selection changes never mutate stored preferences.
- [ ] Reusable checkbox dropdown has accessible label and expanded state, native checkbox behavior, keyboard access, outside/Escape dismissal and clear selected count. Reuse existing icon set in the overview selector. Desktop/tablet respects existing no-mobile-preference behavior.
- [ ] Interaction tests show focused RED/GREEN/refactor evidence.

## References
- [Step 02](02-expense-overview-monthly-grid-reader.md)
- [ADR 005](../../adr/005-mobile-local-preferences.md)
- [React UI recipe](../../docs/methodology/react-ui.md)
- [Design system](../../docs/design-system.md)
- [Execution](../../prompts/execution.md)
