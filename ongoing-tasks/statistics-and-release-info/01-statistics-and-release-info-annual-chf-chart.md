# 01 — CHF chart — Annual Over time series

## Goal

Show the verified monthly CHF totals as yearly chart bars, with the workbook’s separate annual CHF amount as the headline.

## Track

Cross-cutting, read-only Statistics application and frontend.

## What Exists

- `apps/api/src/application/expense-statistics.ts` and `apps/api/src/bootstrap/statistics-runtime.ts` own the yearly query and validated bindings.
- The application already reads monthly CHF headlines and the separate annual CHF summary. The annual chart currently projects only base-currency points.
- `apps/web/src/api/statistics.ts` decodes responses and `apps/web/src/features/statistics/Statistics.tsx` already has a currency selector pattern for annual categories.

## What to Build

- Carry optional monthly CHF points through the existing application, protected controller projection and client decoder using the existing monthly CHF configuration.
- Add the KZT / CHF choice only to Statistics → Over time → Year total, using the workbook base currency for the default.
- Use the selected series for bars, details and the headline. Leave a gap for each unavailable month and keep the workbook headline independent of the bars.

## Acceptance Criteria

- [ ] Application fixture tests prove CHF points use the monthly bindings while the annual CHF headline uses its separate binding even when it differs from the sum.
- [ ] Application and UI tests distinguish signed amounts, numeric zero, unavailable months and an entirely unavailable CHF series.
- [ ] Protected-route and client tests verify safe optional projection, unconfigured and malformed optional CHF compatibility, and existing default denial.
- [ ] UI tests verify currency selection, return to KZT, matching point details and unchanged monthly and category views.
- [ ] Focused RED → GREEN → refactor evidence is recorded in checklist Notes.

## References

- [ADR 010](../../adr/010-read-existing-expense-statistics.md)
- [Prior CHF sources and release evidence](../archive/statistics-chf-totals-checklist.md)
- [Execution protocol](../../prompts/execution.md)
