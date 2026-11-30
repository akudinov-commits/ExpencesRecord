# 02 — Expense Statistics — Design the Statistics screen

## Goal

Prepare the Statistics screen and the read contracts for owner approval before implementation.

## Track

Product design and architecture.

## What Exists

- Signed-in menu in `apps/web/src/ui/AppNavigation.tsx`, existing Settings and mobile UI controls, and step 01 workbook findings.

## What to Build

- Mock up the Statistics menu item alongside Settings, current-month view and Year total view, using the existing mobile design system.
- Show the total and chart in each view, selected month or year, and how a tap shows an exact bar amount. Show year switching when multiple workbooks are configured.
- Specify loading, unavailable and error states. Use the verified workbook currency and period labels. Propose the validated annual mapping and protected response contract based on step 01.
- Present the mobile design and any new architecture decisions for approval.

## Acceptance Criteria

- [ ] Owner approves the screen proposal including menu placement, month default, period selection, chart detail and readable states.
- [ ] The approved design specifies the protected read contract and source mapping with a visible treatment for unavailable totals.
- [ ] The planned screen uses existing navigation and interface conventions, with usable controls in light and dark themes.

## References

- [Feature architecture](feature-architecture.md)
- [Design system](../../../docs/design-system.md)
- Depends on [step 01](01-expense-statistics-verify-workbook-totals.md)
