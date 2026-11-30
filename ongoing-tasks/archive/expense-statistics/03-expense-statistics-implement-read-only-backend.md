# 03 — Expense Statistics — Implement the read-only backend with TDD

## Goal

Return the approved Statistics totals and chart data from bounded, owner-only spreadsheet reads.

## Track

Backend.

## What Exists

- Owner authorization, annual mapping and the bounded reader under `apps/api/src/application`, with existing protected expense context routes as a pattern.

## What to Build

- Implement the approved mapping, protected read use case and API contract with observed TDD through the existing backend boundaries.
- Resolve the requested period using validated annual workbook configuration. Read the existing calculated values and return the configured reporting currency.
- Verify unauthorized access, unsupported periods, missing values, valid zero values, and switching between configured annual workbooks using synthetic tests.

## Acceptance Criteria

- [ ] Route tests prove unauthenticated and unauthorized requests are denied, and application tests prove only the configured period and ranges are read.
- [ ] Synthetic cases verify that month and year data match the existing cell values exactly, including zeroes, missing values and distinct workbook years.
- [ ] Record focused RED, GREEN and refactor evidence and verify the existing layer boundaries.

## References

- [Feature architecture](feature-architecture.md)
- [Layer boundaries](../../../adr/001-layer-boundaries.md)
- Depends on [step 02](02-expense-statistics-design-statistics-screen.md)
