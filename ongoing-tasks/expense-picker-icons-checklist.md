# Expense picker icons

## Goal

Help both household members recognize categories and currencies at a glance wherever they select them.

## Scope

- Use shared category and currency pickers on Add, Edit, deduction fields, Settings and Statistics where those choices are available.
- Show a small date-picker-style outline for each of the 25 approved expense categories and flags for configured currencies. Include neutral icons for future unmapped choices.
- Keep existing choices, persistence, validation and keyboard/touch behavior usable.
- App version 2.1.0. Include the two-sentence About summary and check it in the existing verification step.

## Architecture

See [feature architecture](expense-picker-icons/feature-architecture.md).

## Steps

- [x] [01 — Implement and verify shared pickers](expense-picker-icons/01-expense-picker-icons-shared-pickers.md)
- [x] [02 — Publish checked Preview](expense-picker-icons/02-expense-picker-icons-preview.md)
- [x] [03 — Refine airplane artwork](expense-picker-icons/03-expense-picker-icons-airplane-artwork.md)
- [x] [04 — Refine vehicle artwork](expense-picker-icons/04-expense-picker-icons-vehicle-artwork.md)
- [x] [05 — Draw the Supermarket trolley](expense-picker-icons/05-expense-picker-icons-shopping-trolley.md)
- [x] [06 — Publish 2.1.0 to Production](expense-picker-icons/06-expense-picker-icons-production-release.md)

## Notes

- User approved all 25 designs including the revised airplane, mobile phone, cigarette pack, theater masks and school ticket stub.
- Step 01 assigned to Codex Terra worker expense_picker_icons_terra (gpt-6.1-terra) on feature/expense-picker-icons from 343a933. Terra owns the affected web source, web tests and design-system component entry. Sol owns this checklist, scope and acceptance.
- RED → GREEN: `node node_modules/vitest/vitest.mjs run apps/web/test/features/expenses/entry.test.tsx -t 'category picker displays' --maxWorkers=2` failed on missing decorative SVG, then passed after wiring the shared picker.
- RED → GREEN: focused tests in `apps/web/test/ui/pickers.test.tsx` failed for missing Home/End active option, a listbox persisting after focus left, and Space failing to open the list. The corresponding reruns passed. The final suite includes all nine picker tests.
- RED → GREEN: `node node_modules/vitest/vitest.mjs run apps/web/test/app/navigation.test.tsx -t 'About renders an injected production publication date' --maxWorkers=2` failed on missing Version 2.1.0, then passed with the new version, summary and existing date behavior.
- Refactor: replaced synthetic change events and option children with typed choices and `onValueChange`. Focused picker, entry, Statistics and Settings suites passed 55 tests after refactor.
- Final `npm run check` with Node 24 and `VITEST_MAX_WORKERS=1` passed types, lint, 1,106 tests across 78 files, import boundaries and both builds. The preceding two-worker run reached tests and hit an architecture setup timeout.
- Sol independently verified the synthetic gallery at a 320 px browser viewport in both themes. The initial CHF clipping was fixed. All five sample codes fit without horizontal overflow after the fix. The 49 px control, accessible selected values, touch-style selection, Space, arrow keys, End, Enter and Escape were checked. A fresh gallery tab reported zero console errors.
- Sol reviewed the actual diff, links and whitespace. Implementation is locally accepted. Physical iPhone review and hosted delivery remain separate.
- User authorized checked Preview publication on the current feature branch. Terra owns the alias guard and focused delivery tests for step 02. Sol owns the push and release verification.
- Step 02 RED: the focused auth-preview-alias suite failed on the requested new branch and previous branch denial before the guard change. GREEN: the auth-preview-alias and pipeline suites passed all 36 tests. Sol reviewed the exact branch transfer and confirmed the approved alias and URL guards.
- [GitHub Foundation run 47754151793](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/47754151793) passed checks and Preview for 45b15c1462eaf71ac66eab0de59aab22bc1d1bc0, including 1,107 tests across 78 files.
- The stable Preview alias points to READY deployment dpl_7ocR85Ktt7Psh4gB9AQpVR8xTsQD. The hosted assets show 2.1.0, the two release sentences, the picker logic and styling, and Publication pending. Authenticated Vercel operator checks without an app session returned HTTP 200 for the shell/health and HTTP 401 for session and expense context. Unauthenticated Vercel-level requests redirect to Vercel sign-in.
- Production still points to dpl_AWyXkBj2uhuS4zQ6Une5e87kf39Q. Signed-in physical iPhone review remains open. Hosted evidence is kept locally for the next authorized Git update so recording it does not redeploy Preview.
- The first iPhone Preview confirmed the Tickets and Hotels icon reads as a cross. Step 03 tracks the requested visual correction and checked Preview refresh.
- Step 03: Terra redrew the airplane outline as a visual-only SVG path update. The existing picker suite passed all 9 tests. Sol inspected the 20 px airplane in the open list and selected value at a 320 px browser viewport using the synthetic gallery. The shape matches in both locations and the browser reported no errors.
- [GitHub Foundation run 47755554193](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/47755554193) passed checks (1,107 tests) and Preview for c4d9e5c85b139841c9873b447ceb084989b3a589. Stable Preview points to READY deployment dpl_3Vc9DTehF7bhbc6jRJKS7wnhjfCF. Its 2.1.0 bundle contains the new path and omits the old path. Production alias targets the same prior deployment. The new icon awaits phone review.
- Step 04 tracks the requested side-profile Car and Taxi icons and the checked Preview refresh.
- Step 04: Terra updated only Car and Taxi SVG paths and added synthetic gallery options. The existing picker suite passed all 9 tests. Sol verified both 20 px outlines at 320 px in the option list and selected value, distinguished the taxi roof sign, and observed no console errors. The change is visual-only.
- [GitHub Foundation run 47756196643](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/47756196643) passed checks and Preview for 2f920fec365bc12bc7a56bbeb7dc97dc58bc71a3, with 1,107 tests across 78 files. Stable Preview targets READY deployment dpl_7HumTK8is8UrFXQYZkRCx2XT5Hrg. Its 2.1.0 bundle matches both side-profile paths. Production stays on the prior deployment. Physical iPhone review of the vehicle artwork is pending.
- Step 05 records the requested supermarket trolley and checked Preview refresh.
- Step 05: Terra changed only the Supermarket and groceries SVG path values. The existing picker suite passed all 9 tests. Sol visually verified the trolley at 20 px in a 320 px synthetic gallery, with matching art in the option and selected value and no browser errors. The change is visual-only.
- [GitHub Foundation run 47760659312](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/47760659312) passed checks and Preview for 1ab73ff4993f09559b791b932d72dbd80e3f0fb9. Stable Preview targets READY deployment dpl_59ADcQA7UdATvwKtmcURbGpbQ5DX. Its 2.1.0 bundle contains the new trolley path for both category IDs and omits the basket. Physical iPhone review of this artwork is pending.
- The owner approved publishing the reviewed 2.1.0 feature to Production. The stable Preview is on dpl_59ADcQA7UdATvwKtmcURbGpbQ5DX and the prior Production deployment dpl_AWyXkBj2uhuS4zQ6Une5e87kf39Q is the rollback target. The release uses existing workbook, auth and environment settings.
- [Main checks run 47761374013](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/47761374013) passed for eb669294119ee8ae400d3f861c801239447f480e. All 1,107 tests across 78 files passed with types, lint, boundaries and builds. The source tree matched the checked Preview for all runtime and check paths.
- Published 2.1.0 on 2026-12-07 at 14:17 Asia/Qyzylorda. Production points to READY deployment dpl_3ESBgXnzoTmpFRv5UAikswhjTmib. Verified the live version, publication date, final artwork, health, exact Google redirect callback and 401 responses for anonymous session and expense context. Preview remains on dpl_59ADcQA7UdATvwKtmcURbGpbQ5DX. READY rollback dpl_AWyXkBj2uhuS4zQ6Une5e87kf39Q was retained. Fresh signed-in iPhone verification is pending.
- Removed the merged picker branch locally and on GitHub after checking ancestry, worktrees, dependent branches and open pull requests. Removed the transient release source export.
