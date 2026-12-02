# 01 — Statistics in CHF — Implement and verify CHF totals

## Goal

Display existing workbook CHF monthly and annual totals in the Statistics Over time view.

## Track

Implementation and local verification.

## What Exists

The protected Statistics query, workbook reader, mobile totals card and approved read-only statistics architecture are in use. The 2026 CHF cells and differences in formula definitions were verified read-only.

## What to Build

Extend the existing private Statistics mapping, query result, UI client and totals card with the optional CHF amounts. Display the two annual breakdown amounts when provided. Keep charts and the category view in the existing reporting currency.

## Acceptance Criteria

- Focused synthetic tests demonstrate meaningful RED and GREEN for mapping, read behavior and rendering. The existing protected route and response behavior remain intact.
- Configured numeric values are read from the selected period only. Blank or invalid data is unavailable and zero remains visible. Configurations without CHF keep the existing view.
- A short note explains the monthly and annual rate distinction. No underlying spreadsheet edit or financial calculation in the app.
- Run the full repository check and record evidence in the checklist before requesting review.

## References

- [Feature architecture](feature-architecture.md)
- [ADR 010](../../../adr/010-read-existing-expense-statistics.md)
- [Execution protocol](../../../prompts/execution.md)
