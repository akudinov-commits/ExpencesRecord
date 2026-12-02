# Statistics in CHF

## Goal

Show the workbook's existing CHF spending totals alongside KZT in Statistics.

## Scope

- Add a CHF amount under the KZT headline in the month and year Over time views.
- Show annual core spending and tickets and hotels in CHF where the workbook provides them.
- Keep chart values and By category in KZT. Read existing formulas through the protected Statistics route with optional private year and month bindings.
- Verify using synthetic data and the existing read-only 2026 source evidence. Hosted settings and delivery require the corresponding release authorization.

## Architecture

See [feature architecture](./statistics-chf-totals/feature-architecture.md) and [ADR 010](../adr/010-read-existing-expense-statistics.md).

## Steps

- [x] [01 — Implement and verify CHF totals](./statistics-chf-totals/01-statistics-chf-totals-implement.md)
- [ ] [02 — Publish and verify Preview](./statistics-chf-totals/02-statistics-chf-totals-preview.md)
- [ ] 03 — Release to Production and close (planned · detail written before execution)

## Notes

- 2026-12-02. Read-only verification confirmed E37 in each 2026 monthly tab and K17, K16 and L16 in Totals. Each month uses its local CHF rate and the annual amounts use the rate on Totals. No live data or credentials are needed as test fixtures.
- Sol assigned local implementation and test execution to Terra on feature/statistics-chf-totals. Sol reviewed the final diff, including the bounded read, typed projection, malformed optional payload handling and heading hierarchy.
- RED under Node 24 and VITEST_MAX_WORKERS=2. `node node_modules/vitest/vitest.mjs run apps/api/test/application/expense-statistics.test.ts apps/web/test/app/statistics.test.tsx -t CHF` failed the two new cases. The configuration rejected the CHF binding and the UI could not find 0.00 CHF.
- Protected route RED. `node node_modules/vitest/vitest.mjs run apps/api/test/bootstrap/statistics-runtime.test.ts -t 'protected route projects' --testTimeout 20000` failed because the projected CHF field was absent. The successful behavioral RED followed an initial startup timeout.
- Optional response RED. `node node_modules/vitest/vitest.mjs run apps/web/test/app/statistics.test.tsx -t 'malformed optional CHF'` failed because a malformed optional amount suppressed the 99.25 KZT total.
- GREEN after refinements. The three affected suites passed 40 tests, covering monthly and annual CHF, zero and missing values, protected response projection and the KZT fallback. The final `npm run check` passed 1,049 tests in 77 files, typecheck, lint, 99-module boundary verification and both builds.
- Verification used synthetic fixtures. The workbook, hosted configuration and deployments were untouched during implementation. Physical iPhone and hosted checks remain for delivery.
- The owner authorized publishing the CHF feature to the stable Preview on 2026-12-02.
- Preview guard RED and GREEN under Node 24 and VITEST_MAX_WORKERS=2. The focused Vitest command for tests/delivery/auth-preview-alias.test.ts first returned 13 failures and 14 passes because the old ref was accepted and the CHF feature ref was denied. After rotating the exact ref, all 27 tests passed.
- Added and read back 14 labeled CHF test cells in the existing App Testing workbook (Sep–Nov D44:E44 and Totals A48:B51). CHF configuration uses those formulas. Vercel confirmed EXPENSE_STATISTICS_JSON remains a Preview-only Secret. No real workbook fitting or Production setting changes were made.
