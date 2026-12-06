# CHF chart, amount display and release information

## Goal

Show monthly CHF totals in the yearly Statistics chart, display amounts consistently to two decimal places, and make the installed app's release information easy to find.

## Scope

- Add a KZT / CHF selector in Statistics → Over time → Year total. Use the workbook's monthly CHF totals for the bars and its separate annual CHF total for the headline.
- Show exactly two decimal places on displayed amounts in Statistics, Add and Edit. Preserve the precision of entry, sorting, chart geometry, formulas and saves.
- Add a compact About view below Sign out in the signed-in ⋯ menu. Show the app's version, Production publication date and a two-sentence summary. Begin at 2.0.0 and follow semantic versioning thereafter.
- Verify in checked Preview, review on iPhone and release to Production after approval.
- Keep Sheets structure, formatting, formulas and data unchanged. Keep the existing public About, Privacy and Terms links available. Changes to authentication, write rules, monthly daily chart currency and workbook scope are outside this feature.

## Architecture

See [feature architecture](./statistics-and-release-info/feature-architecture.md), [ADR 001](../adr/001-layer-boundaries.md), [ADR 010](../adr/010-read-existing-expense-statistics.md) and [existing CHF totals](./archive/statistics-chf-totals-checklist.md).

## Steps

- [x] [01 — Add the annual Over time CHF series](./statistics-and-release-info/01-statistics-and-release-info-annual-chf-chart.md)
- [x] [02 — Standardize displayed amounts to two decimals](./statistics-and-release-info/02-statistics-and-release-info-two-decimal-display.md)
- [x] [03 — Add About and semantic release information](./statistics-and-release-info/03-statistics-and-release-info-about-version.md)
- [ ] [04 — Verify in Preview and release 2.0.0](./statistics-and-release-info/04-statistics-and-release-info-verify-and-release.md)

## Notes

- 2026-12-06. The user agreed to the CHF, formatting and About plan and requested its scaffold. This scaffold is documentation only. TDD begins with the first implementation step. Record actual RED, GREEN and refactor evidence here for each behavior. Preview publication, main merge and Production release follow the existing approval workflow.
- Prior read-only discovery verified E37 on all 12 2026 month tabs and Totals!K17 for the annual CHF headline. The CHF source cells inspected display two decimals and retain additional calculated precision. The annual headline can differ from the sum of monthly bars because the source formulas use different rates and adjustments.
- 2026-12-06. Sol assigned Step 01 to `release_info_terra` (gpt-6.1-terra) on `feature/statistics-and-release-info` at base `11b6592`. Terra owns Statistics application/HTTP/client/UI changes and focused tests for this step. Sol owns the checklist, review and delivery gates.
- Step 01 accepted after Sol reviewed the application, controller, client, UI and tests. Focused RED runs using `node node_modules/vitest/vitest.mjs run` with the affected file and a test filter showed missing application `chfPoints` in “CHF bindings read selected month and annual values including zero and missing”, absent protected projection in “annual CHF points are projected without private fields”, and no Currency selector in “annual time chart selects CHF with independent headline and matching signed, zero and missing points”.
- Step 01 GREEN/refactor. `node node_modules/vitest/vitest.mjs run apps/api/test/application/expense-statistics.test.ts apps/api/test/api/expense-statistics.test.ts apps/web/test/app/statistics.test.tsx` passed all 51 tests under Node 24 with `VITEST_MAX_WORKERS=2`. `npm run typecheck` passed. The optional series uses aligned month keys and maintains the existing protected projection, client fallbacks and four-concurrent read limit. A fully configured year can read 28 cells plus sheet metadata. Google read errors still follow the existing query failure handling.
- 2026-12-06. Sol reassigned `release_info_terra` (gpt-6.1-terra) to Step 02 on the same branch and base after Step 01 acceptance. Terra owns the frontend amount display and affected tests. Sol retains the checklist, acceptance and delivery gates.
- Step 02 accepted after Sol reviewed the shared formatter and all changed display paths. Meaningful REDs used `node node_modules/vitest/vitest.mjs run apps/web/test/app/statistics.test.tsx -t 'statistics displays two decimals'` (rendered 1,234,567.896 KZT instead of 1,234,567.90 KZT) and `node node_modules/vitest/vitest.mjs run apps/web/test/features/expenses/review.test.tsx -t 'precise stacked amounts'` (unrounded stacked amount label).
- Step 02 GREEN/refactor. `node node_modules/vitest/vitest.mjs run apps/web/test/app/statistics.test.tsx apps/web/test/features/expenses apps/web/test/features/expense-edit apps/web/test/app/navigation.test.tsx` passed all 136 tests in 11 files. Typecheck and scoped ESLint passed. Exact values still control amounts submitted, chart geometry and sorting, and exact formula disclosures remain available.
- Step 02 Edit evidence correction. The Edit-specific RED was missed before the initial display edit. After restoring the original Edit total formatter, `node node_modules/vitest/vitest.mjs run apps/web/test/features/expense-edit/edit.test.tsx -t 'precise Edit retains input'` failed for the old precision. After reapplying the scoped display change, `node node_modules/vitest/vitest.mjs run apps/web/test/features/expense-edit` passed all 43 tests. This establishes the regression check through a reversal and replay. It is not evidence of an original pre-implementation Edit RED.
- 2026-12-06. Sol assigned `release_info_terra` (gpt-6.1-terra) to Step 03 on the same branch and base after Step 02 review. Terra owns the About record/view, narrow navigation wiring and focused tests. Sol retains the checklist, release procedure and delivery controls.
- Step 03 accepted after Sol reviewed the About view, public build date input, existing navigation and tests. RED before implementation: `node node_modules/vitest/vitest.mjs run apps/web/test/app/navigation.test.tsx -t 'About'` failed seven interaction cases because the menu lacked About. The observed order ended in Statistics and Sign out.
- Step 03 GREEN/refactor: `node node_modules/vitest/vitest.mjs run apps/web/test/app/navigation.test.tsx apps/web/test/app/statistics.test.tsx apps/web/test/app/expense-access.test.tsx apps/web/test/features/expenses/navigation.test.tsx apps/web/test/features/expense-edit/navigation.test.tsx` passed all 44 tests in five files. This covered menu order, pending and valid About dates, invalid calendar dates, Back/Home focus and draft retention. The final build uses a direct Vite environment reference to the one public publication-date value. The Production guide documents how the checked release supplies it.
- 2026-12-06. Sol assigned the local verification portion of Step 04 to `release_info_terra` (gpt-6.1-terra) on the same checkout and branch. Preview, iPhone review, main merge and Production are pending separate delivery authorization.
- Step 04 local verification passed. Terra built the web workspace with a synthetic `VITE_RELEASE_PUBLISHED_ON=2030-02-07` via `npm run build --workspace @expences/web` and verified the built JS contained the test date and 2.0.0. With the value cleared, the ordinary output omitted the test date.
- Final `npm run check` passed on Node 24 with `VITEST_MAX_WORKERS=2`: typecheck, lint, all 1,095 tests in 77 files, dependency boundaries (103 modules and 353 dependencies), and API and web builds. The first run found a stale mobile Settings test expecting “Remove 5 KZT”. The final suite passed after updating that test to the intentional “Remove 5.00 KZT” label.
- Sol verified feature and Production guide links and diff whitespace. Implementation remains local. The complete delivery step remains open for approved Preview publication, iPhone review and Production verification. The workbook and hosted settings were not changed.
- 2026-12-06. After local implementation handoff, the user asked to continue. Sol resumed Step 04 with the existing stable owner-only Preview and interpreted this as Preview publication only. The previous stable Preview deployment and checked main at 11b6592 were verified before the push.
- Sol assigned the Preview guard to `release_info_terra` (gpt-6.1-terra) in `scripts/assign-auth-preview.ts` and `tests/delivery/auth-preview-alias.test.ts`. Observed RED with `node node_modules/vitest/vitest.mjs run tests/delivery/auth-preview-alias.test.ts`: the new branch was denied and the old two-person branch was still allowed (13 failed, 16 passed). GREEN/refactor with the same command passed 29 tests, followed by scoped ESLint and diff checks. Sol reviewed the exact branch transition and unchanged alias/domain guard.
