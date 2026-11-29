# 01 — App navigation — Design and transitions

## Goal
Agree the toolbar/menu layout, meaning of Home and safe transitions before implementation.

## Track
Frontend design/interview; Sol-owned documentation, no behavior implementation.

## What Exists
- App's separate Sign out action; ExpenseScreen's gear/Options appearance view.
- Add and Edit review/Back, Edit dirty-discard, saving locks and unknown/partial recovery.
- User-requested Home plus extensible options with Settings and rarely used Sign out.

## What to Build
- Concrete common-toolbar proposal and Home destination decision.
- Screen/transition coverage for entry, Settings, Add/Edit review, outcomes and recovery.
- Minimal component ownership/callback proposal respecting existing FE separation.
- Bounded Terra assignments and meaningful tests/checks for steps 02–03.

## Acceptance Criteria
- [x] Home destination and toolbar/menu visual direction are agreed without inventing dashboard scope.
- [x] Settings reuses appearance; Sign out is inside the menu; no duplicate gear/permanent logout.
- [x] Draft/discard, busy lock and unknown/partial recovery behavior is explicit and approved.
- [x] Minimum frontend contracts/ownership and implementation test plan are agreed; existing backend contracts remain unchanged.

## References
- [Feature architecture](feature-architecture.md)
- [Feature checklist](../app-navigation-checklist.md)
- [Existing design system](../daily-expense-entry-ui/feature-architecture.md)
- [Edit design](../expense-cell-edit/feature-architecture.md)
