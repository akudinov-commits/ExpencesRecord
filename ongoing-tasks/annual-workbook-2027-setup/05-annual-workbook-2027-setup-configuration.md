# 05 — Annual workbook 2027 setup — Configure January routing and statistics

## Goal
Add verified January 2027 to the app's annual mapping and preserve full 2026 history, using existing security and application layers.

## Track
Backend configuration, application and frontend compatibility.

## What Exists
- `EXPENSE_WORKBOOKS_JSON` parsed by `apps/api/src/bootstrap/mapping-config.ts` and existing expense/overview/edit runtimes.
- `EXPENSE_STATISTICS_JSON` parsed by `apps/api/src/bootstrap/statistics-runtime.ts`, including explicit month, annual total/category and optional CHF bindings.
- Existing Household Production credentials and Personal Preview/test workbook separation.

## What to Build
- Prepare concrete 2027 workbook/year/January mapping from verified audit: owner workbook identifier, month title/range/date encoding, category IDs/columns and storage currency, supported FX cells, monthly totals and existing base currency behavior. Confirm real January mapping, no configuration for February–December until owner creates them.
- Prepare statistics January daily total column, monthly grand/category totals, annual total/category ranges and monthly/annual CHF bindings from reconciled source cells. Preserve every existing 2026 mapping and statistics definition.
- Validate configuration through actual parsers and existing reader/use cases with isolated synthetic 2026/2027 fixtures. Verify Add/Edit/deduction/comment/Month view and Statistics routing across Dec 31 2026 / Jan 1 2027, existing preferences on changed catalog, current/past date, historical year selection, January-only missing-month behavior and no accidental fallback into another year. If existing contracts need behavior changes, record design scope and implement TDD under existing layers.
- Run the owner-authorized temporary real January integration test after private mapping validation: verify a blank Jan 14 (row 15) and capture whole used-grid baseline, register one small distinct test entry in each of the 25 mapped categories using actual backend preview/save guards and current owner grants, using multiple currencies including native UAH and 10,000 KZT Utilities. Separately exercise the two existing manual USD/EUR currency-only expense buckets in the same row as temporary test values, since they are not named app categories. Verify each exact recorded value/formula, all source totals, category/CHF/annual statistics and Month view readbacks. Always restore the original blank input cells in a finally cleanup using guarded exact current test-value comparisons; never clear unrelated/concurrently edited values. Verify zero/blank baseline and no residual test entries/comments or unrelated changes. No real data test writes outside this one owner-authorized row.
- Prepare private environment updates with only the planned 2027 definitions. Keep real workbook IDs/configuration out of Git and ordinary Preview; isolated test mappings use synthetic workbook data. Production activation occurs in step 06 after verification and approval.

## Acceptance Criteria
- [x] Verified January year/month/category/FX and all statistic bindings validated by existing application parsers, including year boundaries and absent later months.
- [x] 2026 mapping and historical statistics preserved, January 2027 uses correct workbook and data sources; existing authorization/writing layers unchanged unless separately agreed and tested.
- [x] Actual read-only owner checks compare mapped totals to step 03/04 evidence; synthetic tests prove routing and safe behavior. Explicitly authorized live January test verifies all 25 registered categories and two manual currency buckets, daily/monthly/category/year/CHF totals and complete cleanup with exact read-back.
- [x] Private configuration prepared and isolated from public Git/data; no Production activation yet.

## References
- [Step 04](04-annual-workbook-2027-setup-fx.md)
- [Mapping configuration](../spreadsheet-mapping-configuration/feature-architecture.md)
- [Production and iPhone setup](../../docs/production-and-iphone.md)

## Verification evidence

Private production and Preview mapping/statistics candidates passed the existing configuration parsers. Production retains all recorded 2026 months and covers January 2027 only. Existing Preview mapping 2020 and 2026 entries are retained exactly from the local test config; 2026 Statistics bindings reconstructed from the observed fixture sources and accepted historical evidence. Sensitive deployed Statistics values cannot be compared directly, so exact hosted preservation must be checked during delivery. Preview candidate requires new isolated Jan2027/Totals2027 tabs, subject to publication/fixture approval. Actual January 2027 test and exact cleanup completed; see feature checklist for independent 31 daily formula, monthly/year, all category and CHF checks, and the resolved owner decision about Lessons inclusion. No 2026 or cloud modifications.
- Lessons inclusion accepted and retested: daily, monthly, annual and School chart total 57 KZT for test Lessons 37 plus School 20; 10,000 Utilities remains recorded but excluded. App readbacks and exact full-grid cleanup passed. See aggregate feature checklist for evidence. Step 05 accepted for private candidates; hosted verification is an explicit step 06 criterion.
