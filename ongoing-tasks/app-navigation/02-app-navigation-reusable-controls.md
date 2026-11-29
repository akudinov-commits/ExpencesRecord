# 02 — App navigation — Reusable controls

## Goal
Implement the approved shared navigation presentation with observed TDD.

## Track
Frontend UI; Terra coding/tests, Sol supervision/review. Depends on step 01.

## What Exists
- Shared Button/IconButton/tokens/gallery and React Testing Library/Vitest.
- Approved toolbar/menu presentation and contracts from step 01.

## What to Build
- Reusable presentational toolbar and options action panel using existing primitives.
- Home, Settings and Sign out presentation; expanded/dismissal/focus behavior.
- Existing style conventions for phone widths and light/dark appearances.

## Acceptance Criteria
- [x] Focused tests observe meaningful RED before interaction implementation, then GREEN/refactor/rerun with exact evidence returned to Sol.
- [x] Named controls support touch/keyboard, expanded state, Escape/outside dismissal and correct focus return.
- [x] Generic controls emit intents without auth/client access, expense policy or draft resets.
- [x] Disabled/busy controls prevent callbacks; menu content is limited to approved actions.
- [x] Phone-width light/dark views show no overflow, preserve readable touch targets and fit the existing Apple-inspired design.

## References
- [Step 01](01-app-navigation-design-and-transitions.md)
- [Feature architecture](feature-architecture.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Execution](../../prompts/execution.md)
