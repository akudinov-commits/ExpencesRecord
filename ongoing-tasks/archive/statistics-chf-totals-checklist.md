# Statistics in CHF

## Goal

Show the workbook's existing CHF spending totals alongside KZT in Statistics.

## Scope

- Add a CHF amount under the KZT headline in the month and year Over time views.
- Show annual core spending and tickets and hotels in CHF where the workbook provides them.
- Keep Over time charts and monthly categories in KZT. Add CHF in the annual By category view using the existing workbook rate and category totals.
- Package the approved receipt icon for the favicon, Home Screen, manifest and sign-in mark in the same Preview delivery.
- Verify using synthetic data and the existing read-only 2026 source evidence. Hosted settings and delivery require the corresponding release authorization.

## Architecture

See [feature architecture](./statistics-chf-totals/feature-architecture.md) and [ADR 010](../../adr/010-read-existing-expense-statistics.md).

## Steps

- [x] [01 — Implement and verify CHF totals](./statistics-chf-totals/01-statistics-chf-totals-implement.md)
- [x] [02 — Publish and verify Preview](./statistics-chf-totals/02-statistics-chf-totals-preview.md)
- [x] [03 — Implement CHF for annual categories](./statistics-chf-totals/03-statistics-chf-totals-annual-categories.md)
- [x] [04 — Package the approved app icon](./statistics-chf-totals/04-statistics-chf-totals-app-icon.md)
- [x] [05 — Publish category CHF and the icon to Preview](./statistics-chf-totals/05-statistics-chf-totals-preview-with-icon.md)
- [x] [06 — Release to Production and close](./statistics-chf-totals/06-statistics-chf-totals-production.md)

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
- [Foundation run 46864926731](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46864926731) passed checks and Preview for exact commit 735875e3bb81fe8d2ecc24de87cc4ef4844af550. Vercel confirmed the stable Preview resolves to READY deployment dpl_CjuASmJeL4J7QCGMXMVog4NNbnLN from the same commit and feature branch.
- Hosted read-only verification matched September, October and November CHF headlines, KZT totals and representative daily chart points to the App Testing workbook. Year total and both annual CHF breakdown amounts matched the existing test formulas. The year chart and both category views remained KZT. Health, anonymous app denial and the deployed CHF asset passed using authorized Vercel Preview access and a short-lived test app session.
- The stable Preview is ready for owner review in Over time → November 2026 or Year total. Physical iPhone review remains unperformed. The checked feature is pushed and the verification record is retained locally for the next reviewed branch update.
- The owner extended the active feature to display annual categories in CHF while preserving the workbook. The previous Preview remains available for review of the CHF totals.
- Step 03 was assigned to Terra and reviewed by Sol on the existing CHF feature branch. Workbook accounting and formulas stay unchanged. The app computes display-only annual CHF equivalents from the existing rate and category totals.
- RED under Node 24 with VITEST_MAX_WORKERS=2. The command `node node_modules/vitest/vitest.mjs run apps/api/test/application/expense-statistics.test.ts apps/api/test/bootstrap/statistics-runtime.test.ts apps/web/test/app/statistics.test.tsx -t 'annual categor'` showed the missing binding, protected response 503 and absent Currency selector. The command `node node_modules/vitest/vitest.mjs run apps/api/test/api/expense-statistics.test.ts apps/web/test/app/statistics.test.tsx -t 'protected category projection|annual category currency'` independently showed the omitted CHF projection and absent selector. The focused application test filtered by CHF-base categories then caught a redundant CHF rate read.
- GREEN after refactoring. All 52 focused tests passed across the four affected suites. Cases covered missing or invalid rates, explicit zero, negative values, overflow, malformed optional display data, protected field projection, and unchanged pie, ordering and monthly behavior.
- Final `npm run check` passed 1,055 tests across 77 files, typecheck, lint, dependency boundaries and both builds. No workbook or hosting changes were part of step 03. Hosted and physical iPhone checks remain for delivery.
- The owner approved the final three-line receipt icon and asked for the combined annual category CHF and icon Preview delivery. Production is outside this approval.
- Step 04 packaging by Terra and visual review by Sol reused the approved three-line bitmap. The icon files use navy to the edges and include dedicated 180, 192 and 512 pixel PNGs. Browser, Home Screen, manifest and sign-in references point to the new assets.
- RED under Node 24 with VITEST_MAX_WORKERS=2. The command `node node_modules/vitest/vitest.mjs run tests/delivery/home-screen.test.ts apps/web/test/app/auth.test.tsx` failed three assertions on the old metadata and sign-in mark, with 10 passing. GREEN with the same command passed all 13. Scoped diff checks passed.
- The private Preview Statistics Secret now adds the existing App Testing annual rate cell B48. Read-only verification confirmed that source and the 27 category labels. This release did not change either spreadsheet.
- [Foundation run 46871557810](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46871557810) completed successfully for ee830edaabadeb72f65740f8f1dbcadf9e15b02b. The stable Preview resolves to READY deployment dpl_EU5nvNooYkq6EqQJCY4TZ8tTfYud from that exact revision and feature ref.
- Read-only hosted verification matched all 27 annual category CHF equivalents to the App Testing workbook's existing category totals and annual rate. Monthly categories and the annual Over time chart remain KZT. The app denied anonymous Statistics access.
- Hosted health, HTML, standalone manifest and sign-in bundle passed inspection. All three deployed icon PNGs matched the checked 180, 192 and 512 pixel assets byte for byte. Physical iPhone review was not performed. The deployable revision was pushed and this verification record is retained locally until the next branch update.
- The owner approved promoting the combined CHF and three-line receipt icon release to Production after the checked Preview.
- [Main Foundation run 46873411095](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46873411095) passed for exact merge f3abb3618a4fb3dfbe435378417995cb906b059a. Only the existing Production Statistics Secret was updated. The verified bindings use E37 on Jan–Dec, Totals K17/K16/L16 for yearly CHF totals, and Totals J2 for the annual category rate. Both workbooks remained read-only.
- Vercel built a clean 418-file export of checked main. Production serves READY deployment dpl_2ews9zDqbfay2pP6GEkCgjB4xzrV with the covered source and checks run recorded in its metadata. Stable Preview remained on its separate checked deployment.
- Hosted verification matched all 20 annual category equivalents, November and December CHF totals, and the annual headline and breakdown with the real workbook. Daily and annual chart values and monthly categories still use KZT. December expense context, health, Google callback, anonymous denial and client privacy passed. All three hosted receipt PNGs matched the checked files byte for byte. Authenticated probes used a short-lived operator test session. Physical iPhone icon refresh was not checked.
- The local and remote feature tips were verified ancestors of checked main and had no open PR or feature checkout. The merged branch was removed locally and on GitHub. The feature is archived with its complete step records.
