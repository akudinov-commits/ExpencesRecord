# Sort Statistics category amounts

## Goal

Make the category amount list in Statistics easy to scan and let the owner reverse its order.

## Scope

- Default the By category list to highest amount first. Offer lowest amount first on the same screen.
- Apply the selected order to monthly and annual amounts. Keep it while the Statistics screen is open.
- The slice layout, category colors, workbook reads, and request contract continue to use the current implementation.

## Architecture

See [feature architecture](./statistics-category-sort/feature-architecture.md).

## Steps

- [x] [01 — Implement and verify sorting](./statistics-category-sort/01-statistics-category-sort-implement.md)
- [x] [02 — Verify approved Preview](./statistics-category-sort/02-statistics-category-sort-preview.md)
- [x] [03 — Release and close after approval](./statistics-category-sort/03-statistics-category-sort-release.md)

## Notes

- The owner requested amount sorting for the list beneath the pie, with the highest amount first and a reversible order. Work is on `feature/statistics-category-sort`.
- Step 01 complete. `npm test -- apps/web/test/app/statistics.test.tsx --pool=threads --maxWorkers=2` reproduced the missing Sort by amount control before implementation (one failed and 11 passed). The same focused command passed all 12 tests after implementation. The sorting test covers both directions, stable ties, unavailable amounts, retained direction across periods, and consistent swatches and pie styling.
- Final `npm run check` with Node 24.22.3, npm 11.19.1 and two Vitest workers passed typecheck, lint, 1,039 tests across 77 files, import boundaries and both builds. Built Chromium checks at 320 and 390 px passed in light and dark with synthetic data. Reversing the list made no new request and preserved rendered pie markup. The annual period retained the selected order and the picker fit the viewport.
- The category sort is ready for a separately approved Preview.
- Step 02 authorized. The owner requested publication to the stable Preview. The existing isolated Statistics mapping is present in Vercel Preview. GitHub Preview delivery is enabled, and the previous Preview and Production deployments were both READY.
- Alias guard TDD. `npx vitest run tests/delivery/auth-preview-alias.test.ts --pool=threads --maxWorkers=2` first failed because the new ref was denied and the retired Statistics ref was allowed. The same command passed 25 tests after changing the one permitted ref. The pipeline regression passed six tests. The pinned alias, hostname rules, and checked deployment gate continue to apply.
- Checked Preview publication passed. [Foundation run 46574553776](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46574553776) passed checks and Preview for `636cf55261a33bc9a0df6acf47a0ed4a3fd8e098`. The [stable Preview](https://expences-record-auth-preview.vercel.app) and checked deployment URL resolve to READY deployment `dpl_7sTLqpKrwzY6K4rTN998F68C9jbz`.
- Hosted read-only smoke verified the sort control and both options in the deployed bundle. November and Year total each returned 27 categories from the isolated test workbook, anonymous access returned 401, and health passed. The test workbook's December period is unconfigured. Owner phone review remains open.
- The owner approved Production release with “Ok, push to prod.” This closes Preview review for the checked sorter revision `636cf55`. The release approval does not assert a fresh physical-device test.
- Production preflight verified the expected feature and main refs, successful checked Preview, no open pull requests depending on this feature branch, and the existing READY Production and Preview deployments. The sorter uses the existing application and workbook configuration.
- Step 03 complete. Main merge `a887b7a4e8d6d684cd4d412313c5bf6fa63cac3a` passed [Foundation run 46575423128](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46575423128). Vercel built the audited exact export with 405 tracked files and zero private-value matches, using the existing Production configuration. [Production](https://expences-record.vercel.app) serves READY deployment `dpl_5R1g32TLXALjwdPrYbTLA5JykN1c` with the exact checked merge and run recorded in deployment metadata.
- Hosted read-only checks verified both sorting choices in the Production bundle and owner-only category data for December and Year total, each with 20 real workbook categories. December expense entry, health, anonymous denial, the exact Google callback and public asset privacy checks passed. The stable Preview still serves its checked sorter deployment with the separate test workbook.
- The verified sorter and its Production approval commit are reachable from main. The merged feature branch was deleted locally and on GitHub after checks and deployment verification.
