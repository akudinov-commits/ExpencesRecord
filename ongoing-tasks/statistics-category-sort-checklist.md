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
- [ ] [02 — Verify approved Preview](./statistics-category-sort/02-statistics-category-sort-preview.md)
- [ ] [03 — Release and close after approval](./statistics-category-sort/03-statistics-category-sort-release.md)

## Notes

- The owner requested amount sorting for the list beneath the pie, with the highest amount first and a reversible order. Work is on `feature/statistics-category-sort`.
- Step 01 complete. `npm test -- apps/web/test/app/statistics.test.tsx --pool=threads --maxWorkers=2` reproduced the missing Sort by amount control before implementation (one failed and 11 passed). The same focused command passed all 12 tests after implementation. The sorting test covers both directions, stable ties, unavailable amounts, retained direction across periods, and consistent swatches and pie styling.
- Final `npm run check` with Node 24.22.3, npm 11.19.1 and two Vitest workers passed typecheck, lint, 1,039 tests across 77 files, import boundaries and both builds. Built Chromium checks at 320 and 390 px passed in light and dark with synthetic data. Reversing the list made no new request and preserved rendered pie markup. The annual period retained the selected order and the picker fit the viewport.
- The category sort is ready for a separately approved Preview.
- Step 02 authorized. The owner requested publication to the stable Preview. The existing isolated Statistics mapping is present in Vercel Preview. GitHub Preview delivery is enabled, and the previous Preview and Production deployments were both READY.
- Alias guard TDD. `npx vitest run tests/delivery/auth-preview-alias.test.ts --pool=threads --maxWorkers=2` first failed because the new ref was denied and the retired Statistics ref was allowed. The same command passed 25 tests after changing the one permitted ref. The pipeline regression passed six tests. The pinned alias, hostname rules, and checked deployment gate continue to apply.
