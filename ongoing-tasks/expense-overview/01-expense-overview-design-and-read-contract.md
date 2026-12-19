# 01 — Expense overview — Screen design and read contract

## Goal
Agree the concrete read-only screen, data contract, and deliberate Add handoff before implementation.

## Track
Design and architecture.

## What Exists
- Existing signed-in menu, date control, category picker artwork, mobile preferences, amount display and reusable UI primitives.
- Existing year/month mapping, protected entry-context and statistics reads, and application-owned SheetReader port.
- Approved household read authority and existing Add preview/recheck workflow.

## What to Build
- Prepare a compact mobile mockup: date rows on left, category icon/label columns across top, frozen corner, both axes and bottom totals row, highlighted Today, no-favorites state, reusable checkbox dropdown controls and clearly distinguishable empty/recorded/unavailable cells.
- Agree date selection/current-month navigation, today scroll position, category/column ordering and treatment of future dates, unavailable dates and non-base storage currencies.
- Agree the deliberate two-action behavior: double-tap/click reveals +, explicit + opens Add, scrolling/other selection dismisses. Provide keyboard/assistive equivalent and a thumb-safe target with a small glyph.
- Specify bounded protected read query/response, date and header validation, existing spreadsheet monthly total bindings, absent/error/zero amount semantics, favorite intersection and safe Add handoff. Reuse existing accepted architecture; prepare a proposed ADR if a new architectural decision is needed.
- Confirm explicit handling of an existing unsaved draft and of returning to the overview.

## Acceptance Criteria
- [ ] User-reviewed screen and data contract cover all agreed behaviors, both themes, 320 px/mobile layout, long labels and multiple columns.
- [ ] Date/amount/empty/unavailable/zero, monthly totals and native-currency representation is specified without frontend calculation.
- [ ] Read route, application, infrastructure and frontend responsibilities and private data boundaries are specified.
- [ ] Double-tap and accessible deliberate activation, scrolling dismissal and safe Add preselection are specified before coding.

## References
- [Architecture](feature-architecture.md)
- [ADR 001](../../adr/001-layer-boundaries.md)
- [ADR 002](../../adr/002-sheets-authority-and-year-routing.md)
- [ADR 005](../../adr/005-mobile-local-preferences.md)
- [ADR 011](../../adr/011-two-person-expense-entry.md)
- [Design system](../../docs/design-system.md)
- [Execution](../../prompts/execution.md)
