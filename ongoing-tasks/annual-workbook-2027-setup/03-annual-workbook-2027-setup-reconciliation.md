# 03 — Annual workbook 2027 setup — Independent reconciliation of statistics totals

## Goal
Prove the corrected workbook's numeric statistics are internally consistent according to the actual formulas and owner-approved inclusion/currency rules.

## Track
Read-only calculation verification.

## What Exists
- Corrected 2027 January and surviving summary/totals sheets; step 01 inventory and step 02 change evidence.
- Existing app reads source daily/monthly/category/annual and CHF totals directly from Sheets.

## What to Build
- Independently reconcile each daily total against included categories and day rows; compare category totals to independently summed January rows in each category's storage currency. Validate monthly overall/subtotal definitions.
- Trace all monthly category/total references into annual and year-to-date summary formulas, including excluded/refundable or native-currency categories if present. Confirm deleted February–December tabs cause neither errors nor fabricated statistics.
- Verify CHF monthly totals, annual CHF totals and category conversion semantics using actual mapped FX rates and rounding/tolerance. Explain any legitimate difference caused by exchange rates, distinct total definitions or documented adjustments.
- Record a reconciliation table for every statistics source: tab/cell, definition, reported amount, independently expected amount or reason unavailable, discrepancy and disposition. Retest any repaired issue under step 02 change protocol.

## Acceptance Criteria
- [ ] All configured January daily, monthly, category and annual/year-to-date totals reconcile under their intended inclusion/currency definitions, with rounding tolerance justified and discrepancies resolved.
- [ ] Monthly/annual CHF and category statistics sources verified separately, with valid zero/blank/missing-month semantics.
- [ ] Owner receives a concise findings/reconciliation result before FX update; no material statistics discrepancy remains unexplained.

## References
- [Step 02](02-annual-workbook-2027-setup-corrections.md)
- [CHF statistics architecture](../statistics-and-release-info/feature-architecture.md)
