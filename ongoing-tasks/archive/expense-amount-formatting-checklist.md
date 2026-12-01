# Expense amount formatting

## Goal

Make large amounts readable while the user enters them, using spaces between groups of three digits.

## Scope

- In scope: Amount on Add and the amount rows on structured Edit, with live grouping, paste and cursor handling, using the existing decimal keyboard. Checked delivery to the stable Preview and Production.
- Out of scope: Changing numeric limits, currency and FX behavior, custom formulas, API contracts, persistence or workbook configuration.
- Dependencies: [Design system](../../docs/design-system.md), [ADR 007](../../adr/007-expense-preview-and-write-limits.md), [ADR 008](../../adr/008-expense-cell-edit.md).

## Architecture

See [feature-architecture.md](./expense-amount-formatting/feature-architecture.md).

## Steps

- [x] [01 — Implement and verify grouped amount input](./expense-amount-formatting/01-expense-amount-formatting-input.md)
- [x] [02 — Publish checked Preview](./expense-amount-formatting/02-expense-amount-formatting-preview.md)
- [x] [03 — Release to Production](./expense-amount-formatting/03-expense-amount-formatting-release.md)

## Notes

- The user supplied a payment receipt as the reference for spaces between digit groups. Formatting applies to numeric amount fields on both Add and structured Edit. The owner subsequently approved publishing to the existing stable Preview.
- Sol assigned implementation to `/root/amount_formatting_terra` (`gpt-6.1-terra`) on `feature/expense-amount-formatting` from `5981cec`. Terra owned the shared field, Add and structured Edit integrations, narrow layout, interaction tests and design-system note. Sol reviewed the resulting diff and accepted the step.
- RED: with Node 24.22.3 and `VITEST_MAX_WORKERS=2`, `vitest run apps/web/test/features/expenses/entry.test.tsx apps/web/test/features/expense-edit/edit.test.tsx -t groups` failed both assertions. Add retained pasted nonbreaking spaces and Edit displayed ungrouped digits. Both expected regular space grouping.
- GREEN and refactor: the same two files without the name filter passed 41 tests. Coverage includes grouped paste and plain preview payloads, decimal precision and comma retention, editing around separators and validation of fractional spaces. The shared field groups in a single pass and restores the cursor by ungrouped position.
- `npm run check` passed all 1,044 tests, checked 99 modules at the dependency boundaries and built both apps. One earlier run timed out in unrelated API and tooling tests. After the full pass, the small final guard returned fractional-space deletion to the browser. The focused 41 tests, `npm run typecheck` and `npm run lint` all passed again on the final code.
- The narrow-screen input uses 18px text up to 360px. Layout was checked against the CSS dimensions. Browser and physical iPhone verification remain pending.
- Preview step assigned to the same Terra worker for the delivery guard and focused verification. Sol reviewed the exact allowed ref, the retired ref denial and the unchanged alias, URL and health checks.
- Preview guard RED: with Node 24.22.3 and VITEST_MAX_WORKERS=2, `vitest run tests/delivery/auth-preview-alias.test.ts` failed 13 of 26. The old guard rejected the active branch and accepted the retired sorter branch.
- Preview guard GREEN: the same command passed all 26 tests after rotating the single allowed ref. The normal checked GitHub workflow performs the deployment.
- Preview step local gate passed on the final source with Node 24.22.3, npm 11.19.1 and `VITEST_MAX_WORKERS=2`. `npm run check` passed all 1,045 tests across 77 files, typecheck, lint, 99-module boundary checks and both builds.
- [Foundation run 46686559761](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46686559761) succeeded for checked commit `fc3de5f53167fed0f1f5bb0835925bb9a9a07e52`. The initial attempt hit an assertion while the save test refreshed its category options. The second attempt passed checks and failed in the Vercel build before deploy with a content-range mismatch. The Preview retry passed with the same source.
- The [stable Preview](https://expences-record-auth-preview.vercel.app) points to READY deployment `dpl_H3NZHu6qvWe1nUJNSDvZH4RTAB4k`. Deployment metadata matches the exact branch and commit. Health returned OK, the hosted frontend asset matched the locally checked build byte for byte, and anonymous expense context returned 401. Owner and physical iPhone verification remain open.
- The owner approved the verified Preview for Production. The approved runtime is the checked feature revision. Physical iPhone verification was not performed in this release session.
- Production: [Foundation run 46695986121](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46695986121) passed on the exact main merge `6b3eb282056805e47990947b45629757f577076a`. The clean source export contained 411 tracked files and excluded local secrets and private workbook identifiers. Vercel built the export in the existing Production project.
- [Production](https://expences-record.vercel.app) is READY on `dpl_4R9MNzzPR8SyMeTgfE5hXQ53uWGU`. Its metadata matches the checked main commit and run. The live frontend asset matched the checked build byte for byte. Health returned 200, anonymous expense context returned 401, and the sign-in redirect used the expected callback and PKCE. A short-lived synthetic owner session verified December 1 expense context with 25 categories and eight currencies, no-store and no-referrer. No spreadsheet writes or interactive iPhone verification were performed.
- Verified the local and GitHub feature branch tips were ancestors of main and had no open pull request. Removed `feature/expense-amount-formatting` in both locations after delivery. The Preview alias retained its independently verified test deployment before branch cleanup. Removed the temporary Production source export and ZIP.
