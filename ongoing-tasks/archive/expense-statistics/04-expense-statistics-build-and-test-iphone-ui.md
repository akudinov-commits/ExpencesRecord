# 04 — Expense Statistics — Build and test the iPhone UI

## Goal

Implement the approved Statistics menu and screen using the existing React app and design system.

## Track

Frontend.

## What Exists

- Existing React app and navigation, shared design primitives and typed API client patterns.

## What to Build

- Wire Statistics through the signed-in menu and typed API client. Use the current month on the phone by default and expose Year total and configured-year selection.
- Display the supplied total and daily or monthly bars. Let users select a bar to reveal its exact amount. Render accessible labels and the approved empty, loading and failure states.
- Cover the approved interactions with observed TDD and review narrow mobile layouts in light and dark themes.

## Acceptance Criteria

- [ ] Interaction tests demonstrate menu access, default period, month and year switching, exact bar amounts and empty/error states.
- [ ] Visual and accessibility checks cover small phone widths, both themes, and labeled controls and chart values.
- [ ] Focused RED/GREEN evidence is recorded and the integrated feature passes the required full check before publication.

## References

- [Feature architecture](feature-architecture.md)
- [Frontend recipe](../../../docs/methodology/react-ui.md)
- Depends on [step 03](03-expense-statistics-implement-read-only-backend.md)
