# 04 — Mobile expense preferences — Apply favorites and currency defaults to Add

## Goal
Make frequently used choices quicker to find without changing the expense being entered.

## Track
Frontend integration and TDD. Depends on step 03.

## What Exists
- Add uses protected per-date context, a local draft, and existing preview/save outcomes.
- Edit uses its own reviewed, currency-aware draft. The same-day deduction selector has separate rules.

## What to Build
- Present configured favorites first in Add while keeping all other choices available.
- Apply the chosen currency policy to fresh Add drafts when the selected date's context is ready.
- Preserve valid manual selection, queued amounts, comments and deductions across Settings and review Back. Refresh last-used only when the expense is known saved according to step 02.

## Acceptance Criteria
- [ ] Observed RED and GREEN cover all three modes, favorite ordering, stale context, and preservation of manual choices.
- [ ] Switching dates skips unavailable favorites and defaults without changing prior saved preferences.
- [ ] Failed or unknown saves do not set the last-used currency.
- [ ] Expense request, FX/formula and deduction behavior follow existing contracts.

## References
- [Local Settings](03-mobile-expense-preferences-local-settings.md)
- [Daily Add UI](../daily-expense-entry-ui-checklist.md)
- [Same-day deductions](../same-day-category-deductions-checklist.md)
- [Execution protocol](../../prompts/execution.md)
