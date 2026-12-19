# 05 — Expense overview — Preselected Add handoff and refresh

## Goal
Connect the signed-in overview screen to the existing Add screen using the selected cell's date and category.

## Track
Frontend navigation and integration.

## What Exists
- `apps/web/src/app/App.tsx`, `apps/web/src/ui/AppNavigation.tsx`, `apps/web/src/features/expenses/ExpenseScreen.tsx`, `draft.ts`, `registration.ts`.
- Existing Add default category/currency modes, review/conflict/save flow and navigation lock.
- Grid action and typed client from previous steps.

## What to Build
- Add Expense overview with a small reusable icon to the signed-in ⋯ menu alongside Settings and Statistics. Maintain Home navigation and other menu actions.
- On explicit + for an eligible selected cell, open Add with exact date and stable category ID; that explicit category applies to the draft even when a category preference differs. Preserve existing currency-mode behavior.
- Respect save/navigation locks, supported date/category validation and agreed unsaved-draft handling; use normal Add preview/recheck/save.
- Refresh monthly data when reopening overview after save/relevant navigation, preserving the in-session month and selected columns and clearing any revealed action. Prevent stale responses from overriding newer month/selection.

## Acceptance Criteria
- [ ] Overview opens from signed-in menu and navigation returns to normal Add/Home/Settings/Statistics.
- [ ] Explicit + opens Add with exact target date/category, including past dates and blank or populated cells; no writes occur from overview.
- [ ] Category defaults cannot override explicit target; existing currency/default behavior, unsaved-draft and saving guards, review/concurrency controls are regression-tested.
- [ ] Reopening overview after confirmed save refreshes authoritative read values; stale requests and unavailable context are handled safely.
- [ ] TDD evidence covers navigation, preselection, refresh and guard behavior.

## References
- [Step 04](04-expense-overview-frozen-grid.md)
- [Category entry preferences](../category-entry-preferences-checklist.md)
- [ADR 007](../../adr/007-expense-preview-and-write-limits.md)
- [ADR 011](../../adr/011-two-person-expense-entry.md)
- [Execution](../../prompts/execution.md)
