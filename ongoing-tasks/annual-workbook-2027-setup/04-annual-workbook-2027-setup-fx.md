# 04 — Annual workbook 2027 setup — Update actual FX rates

## Goal
Update the January 2027 FX conversion cells with verified current rates and ensure all dependent statistics still reconcile.

## Track
FX research and controlled spreadsheet update.

## What Exists
- Audited actual rate references, currency bindings, direct base-currency and native-storage behavior, reconciliation baseline.

## What to Build
- Research current rates from reliable sources at execution, record publication/as-of date and source URL for each supported non-base currency and any CHF statistic conversion rate.
- Match each quote to the actual original formula's base/quote direction, multiplier/divider and applicable unit/scaling. Confirm numbers and intended cells with owner, preserving existing reference locations and formulas. Base currency has no conversion rate unless the established spreadsheet definition requires one.
- Update only agreed 2027 FX value cells using scoped existing owner access, then re-read values and dependent calculations. Repeat relevant step 03 observations to verify conversions and totals with the new rates. Record rate sources and before/after evidence privately as appropriate.

## Acceptance Criteria
- [ ] Every updated rate has verified currency, direction, numeric value, as-of date and cited reliable source; no future-date or invented rate.
- [ ] Exact intended 2027 rate cells updated and recalculated values verified; existing formulas, structure and 2026 data preserved.
- [ ] KZT/CHF and category/month/year totals remain reconciled after rate changes.

## References
- [Step 03](03-annual-workbook-2027-setup-reconciliation.md)
- [ADR 002](../../adr/002-sheets-authority-and-year-routing.md)
