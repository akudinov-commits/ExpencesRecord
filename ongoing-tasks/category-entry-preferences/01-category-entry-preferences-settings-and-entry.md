# 01 — Category entry preferences — Settings and entry lifecycle

## Goal
Implement the three category modes using the existing phone preference and Add lifecycle.

## Track
Frontend.

## What Exists
- `apps/web/src/features/options/preferenceStorage.ts`, `ExpensePreferences.tsx` and `expensePreferences.css`.
- `apps/web/src/features/expenses/ExpenseScreen.tsx`, `draft.ts`, `registration.ts`.
- Existing mobile settings/storage interaction tests and reusable category picker.

## What to Build
- Extend validated preferences with backward-compatible category mode, fixed and last-used IDs.
- Show Expense category settings with its own radio group, fixed selection and unavailable status; share existing visual style.
- Apply the category choice to fresh Add drafts and preserve active draft selection. Update last category and currency together from a confirmed Add result.
- Use focused TDD for all behavior changes.

## Acceptance Criteria
- [ ] Legacy records retain existing currency/favorite values and restore a safe default category mode. Invalid values, blocked storage and reset remain covered.
- [ ] All three modes work initially, after confirmed save and on reopening, with independent category and currency fixed choices/favorites.
- [ ] The selected category can be overridden for one draft; settings/refresh and unavailable date context cannot silently switch pending amounts to another category.
- [ ] Remembered category updates only on confirmed expense save, including partial comment failure; failed/uncertain saves preserve history.
- [ ] Existing desktop behavior, review, deduction handling, reset and currency behavior pass regression tests.
- [ ] Both radio groups have distinct accessible labels and the fixed category picker reuses shared icon controls and responsive style.

## References
- [ADR 005](../../adr/005-mobile-local-preferences.md)
- [React UI recipe](../../docs/methodology/react-ui.md)
- [Execution](../../prompts/execution.md)
