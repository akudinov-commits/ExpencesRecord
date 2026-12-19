# 08 — Month view — Subtle weekend styling

## Goal
Make Saturday and Sunday slightly warmer to distinguish weekends from weekdays in the monthly grid.

## Track
Frontend / visual Preview follow-up.

## What Exists
- Checked Month view Preview, shared light/dark theme tokens and existing Today highlight.
- Monthly grid renders actual calendar dates and weekday labels with sticky date column, header and totals.

## What to Build
- Identify Saturday and Sunday by the calendar date in UTC, independent of browser time zone, and apply a subtle warm row tint and date-label treatment using existing theme tokens.
- Let the existing Today highlight take precedence, including when today falls on a weekend. Keep all amounts legible, sticky cells opaque and the date/header/totals behavior intact.
- Add focused failing-first weekend classification test and verify both themes through the existing synthetic Month view gallery. Retain 2.3.0 for the same unreleased feature and refresh checked Preview.

## Acceptance Criteria
- [ ] Saturday and Sunday are visually distinct with a subtle warm tone, weekdays regular, and Today still highlighted even on a weekend.
- [ ] Focused RED/GREEN tests prove weekday/weekend and Today treatment; existing grid interactions and frozen styles pass regression checks.
- [ ] Verify actual narrow-width light and dark styles and exact checked Preview delivery; no backend, workbook or Production change.

## References
- [Month view viewport correction](07-expense-overview-month-view-frozen-totals.md)
- [Design system](../../docs/design-system.md)
- [Execution](../../prompts/execution.md)
