# 03 — Statistics in CHF — Annual categories

## Goal

Show CHF equivalents in the Year total category list with a KZT / CHF selector.

## Track

Implementation and local verification.

## What Exists

The annual category chart uses the workbook's KZT category totals. The workbook already stores an annual CHF rate.

## What to Build

Use an optional private annualCategoriesChfRateCell binding on the existing annual Statistics tab. Read the finite positive rate, divide each base-currency category total by it for CHF display, and return the optional CHF amount beside the base amount. Keep the original series for pie proportions and sorting. Add a selector only when annual CHF values are available.

## Acceptance Criteria

- [ ] Focused tests demonstrate RED before implementation and GREEN for the mapping, protected response and UI.
- [ ] KZT stays the default. CHF displays annual equivalents without affecting pie proportions or order. Monthly categories keep the existing behavior.
- [ ] Missing or invalid rates leave KZT available. Zero and negative values keep their meaning. The response contains no sheet ranges or raw rate.
- [ ] The full repository check passes. The workbook remains read-only. Preview and Production delivery require separate approvals.

## References

- [Feature architecture](feature-architecture.md)
- [ADR 010](../../../adr/010-read-existing-expense-statistics.md)
- [Execution protocol](../../../prompts/execution.md)
