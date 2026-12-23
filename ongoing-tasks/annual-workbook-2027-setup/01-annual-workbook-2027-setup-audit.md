# 01 — Annual workbook 2027 setup — Complete workbook audit

## Goal
Identify copied formula, range, date and structural-reference inconsistencies, especially those affecting statistics, before any write.

## Track
Read-only workbook discovery and audit.

## What Exists
- Owner-created `Expences 2027`, copied from 2026 and retaining January only; surviving tabs and exact workbook ID must be confirmed.
- Existing 2026 January–December mapping, daily/monthly/category/year totals and CHF statistics bindings; existing owner read-only Sheets access.

## What to Build
- Confirm exact link/workbook identity, January and any surviving summary/chart tabs. Read the entire used workbook, including hidden cells/rows or named ranges relevant to sums, with bounded reads.
- Compare 2027 formulas and layout to intended 2026 definitions. Check date/weekday formulas, leftover 2026 dates/values/comments, broken/deleted-tab references, circular/error cells, missing/different formulas, FX references and conversion direction.
- Audit each row and column sum: daily total ranges, monthly category totals, grand/subtotals, totals/summary formulas, annual category totals, annual/year-to-date amount and CHF totals/conversions. Check missing-month references and chart data ranges where present.
- Produce a concise findings list ranked by statistics impact, with exact cell addresses, formula/reference issue, intended inclusion/currency semantics, observed vs expected where meaningful and proposed repairs. Identify legitimate differences between totals with different inclusion rules rather than forcing equality.

## Acceptance Criteria
- [ ] Workbook identity, all present tabs, used ranges, date/category layout, source total/FX cells and inherited formula dependencies verified read-only.
- [ ] Every statistics source identified, including KZT/CHF and category/month/year totals; sum-range inconsistencies and broken references documented with exact evidence.
- [ ] Findings and concrete proposed formula corrections presented to owner before applying them. No workbook edits, configuration changes or financial test writes during audit.

## References
- [Architecture](feature-architecture.md)
- [ADR 002](../../adr/002-sheets-authority-and-year-routing.md)
- [Existing statistics architecture](../archive/expense-statistics/feature-architecture.md)
