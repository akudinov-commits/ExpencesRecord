# 01 — Month view follow-up — Reliable gestures and styling

## Goal
Fix reported intermittent cell activation, especially first category, and make cancel clear and reliable.

## Track
Frontend.

## What Exists
ExpenseOverviewGrid.tsx and CSS, grid tests, full-shell synthetic MonthViewGallery and design system.

## What to Build
- Make the whole eligible amount cell activate through a stationary same-cell double-tap or desktop double-click; preserve native scrolling, reject moved/cancelled/multiple pointers and ensure reveal does not trigger Add.
- Reveal + and × actions without changing table size or scroll offsets; explicit Cancel, accessible labels and keyboard focus. Existing dismissal on scroll/other cell/Escape/filter/data remains.
- Remove weekend background tint only; retain warmer foreground and Today highlight.

## Acceptance Criteria
- [ ] Meaningful RED/GREEN for stationary activation across cell target, scroll/movement cancellation, explicit cancellation and Add only upon separate press.
- [ ] Stable cell geometry and scroll position when actions open/close; all target positions work in synthetic narrow viewport, both themes, including touch emulation.
- [ ] Saturday/Sunday dates use warm foreground and weekday-equivalent surface; Today keeps green styling; frozen header/date/totals remain.
- [ ] Design system documentation reflects behavior.

## References
- [Architecture](feature-architecture.md)
- [Prior Month view](../expense-overview/feature-architecture.md)
