# 05 — Expense Statistics — Add the category breakdown

## Goal

Offer a category pie chart for the selected month or year using the labels and amounts already used by its workbook chart. Retain the existing time-based views and period selection.

## Track

Protected backend read and iPhone UI.

## What Exists

- The protected Statistics endpoint, validated annual mapping, existing read-only Sheets adapter and Statistics screen from [step 04](04-expense-statistics-build-and-test-iphone-ui.md).
- Verified monthly and annual pie chart ranges in the [category design](feature-architecture.md#10-approved-category-breakdown).

## What to Build

- Add the approved category data variant to the existing Statistics query. Validate the optional paired sources, use the allowed workbook and period, and return ordered labels and existing amounts through the same authenticated no-store path.
- Add a View picker with Over time as the default and By category for the pie chart. Keep the selected year and period when switching.
- Display positive amounts as slices and provide the category labels and exact workbook amounts in an accessible list. Present zero and missing values distinctly and handle a period without positive values.
- Use observed TDD for API, application and UI behavior. Verify the final local build at small iPhone widths in light and dark. Use synthetic fixtures for application tests.

## Acceptance Criteria

- [ ] The authorized category query returns the configured month or year chart's ordered labels and exact amounts, with separate zero and unavailable states.
- [ ] Invalid requests and unauthorized access are denied. Missing category configuration leaves the over-time query usable. Reads are bounded to the configured label and amount ranges.
- [ ] The iPhone user can switch views without losing the year or period and distinguish a category with zero from one with an unavailable amount.
- [ ] Observed RED and GREEN evidence, focused checks, full repository verification and mobile visual checks are recorded before Preview.

## References

- [Feature architecture](feature-architecture.md)
- [Read contract decision](../../../adr/010-read-existing-expense-statistics.md)
- [Execution protocol](../../../prompts/execution.md)
- Depends on [step 04](04-expense-statistics-build-and-test-iphone-ui.md)
