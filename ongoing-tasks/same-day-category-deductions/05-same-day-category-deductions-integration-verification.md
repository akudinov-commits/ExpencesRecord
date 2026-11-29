# 05 — Same-day category deductions — Integration verification

## Goal
Verify formula meaning, recalculation, preservation and actual UI review before publication, without real-workbook financial tests.

## Track
Cross-layer integration/quality; depends on accepted steps 01–04. Terra runs bounded checks; Sol audits actual evidence.

## What Exists
- Implemented fake-port/API/UI coverage and the isolated test workbook with synthetic month/category/FX/aggregate patterns.
- Existing protected Google read/write/comment setup and separate real-workbook Production.
- Prior read-only structural discovery; no fixture mutation is authorized by this scaffold.

## What to Build
- Propose exact isolated synthetic cells/formulas/comments and a preservation baseline; obtain any required concrete fixture/test-write approval before mutation.
- Exercise source receipt plus live deduction, target populated now/later, subsequent normal target edits, repeated source additions and recognized source-link removal/change.
- Verify configured past dates, mixed storage FX, empty/zero/error states, stale review and dependency rejection; use synthetic ports for unsafe-cycle scenarios rather than damaging the workbook.
- Inspect actual UI in both themes/phone widths and run the required final quality/privacy checks once on frozen source or exact checked CI as agreed.

## Acceptance Criteria
- [x] Any provider mutation is explicitly approved for exact isolated fixtures; no real financial values/credentials/private workbook IDs enter fixtures, Git or logs.
- [x] Google read-back demonstrates one live subtraction; later normal referenced-cell changes recalculate the primary amount and monthly/annual totals correctly without another primary write.
- [x] Repeated primary Add does not duplicate deductions; link change/removal preserves other source terms, referenced cells, formatting, existing comments and unrelated sheet structure/data.
- [x] Source-only deduction operations leave the referenced cell unchanged; any synthetic target change is a separately approved ordinary test action.
- [x] Actual-UI evidence includes visible preexisting referenced amount/currency, zero/empty/unavailable states, review/Back and light/dark layout. Stale responses, busy states and recovery are covered by the React test suite.
- [x] Final npm run check passes types/lint/tests/boundaries/build, and client/versionable-file/log privacy checks pass with actual results; retain prior observed TDD chronology without inventing new RED.

## Local verification

- On the normal Windows host, pinned Node 24.22.3 and `VITEST_MAX_WORKERS=1 npm run check` passed 70 files and 956 tests, typecheck, lint, dependency boundaries (87 modules and 288 dependencies) and both builds. Five delivery child processes failed to start in the sandbox. The full host run passed on the same frozen product files.
- The built React app passed 32 checks in headless Edge with synthetic API responses. The checks covered 320 px and 390 px widths in light/dark, populated/zero/empty/unavailable amounts, Add/Edit review and draft-preserving Back. Controls were labeled and the pages fit the viewport. The browser made zero live API requests or financial writes. The local development page failed to load in the harness. The checked build served as the successful browser target. Device and hosted checks remain pending.
- The scan compared 340 versionable files and both built client assets against configured private values and checked the assets for server-only markers. It found zero matches and printed no configured values. Synthetic browser logs used only synthetic data.

## Approved isolated workbook test

Use the existing **ExpencesRecord — App Testing** workbook and its `Sep` tab. The read-only inspection found the cells below empty. Before sending any write, confirm the owner, workbook, tab, date rows and cell coordinates, and capture a fresh private baseline of entered content, styles, comments, FX and aggregate formulas. Stop if any proposed write cell has acquired content or a comment.

| Step | Synthetic expense actions | Expected result |
| --- | --- | --- |
| 1 | Sep 29 Supermarket `H30`: add 100 KZT, deduct Duty Free `N30`, and add the comment “Deduction test receipt”. | `H30` is 100 KZT with one live reference. `N30` remains blank. |
| 2 | Add 20 KZT to Sep 29 Duty Free `N30`, then add another 25 KZT to Supermarket `H30` while preserving its link. | The target Add alone brings `H30` to 80. The next source Add brings it to 105 with one live reference. |
| 3 | In `H30`, change the link to blank Kiev (UAH) `Y30`, remove it, then restore the Duty Free link. | Totals are 125, 125 and 105. Both receipt terms and the existing comment survive each Edit. `Y30` is read only. |
| 4 | Preview another 10 KZT in `H30`. Edit `N30` from 20 to 30 KZT and attempt to save the stale Supermarket review. | `H30` recalculates to 95, and the stale save is rejected before dispatch. |
| 5 | Sep 30 Kiev (UAH) `Y31`: add 100 UAH and deduct blank Duty Free `N31`. Then add 14 KZT to `N31`. | `Y31` recalculates to 100 UAH minus 14 KZT converted through the configured UAH rate. The receipt term remains in UAH. |

The writable set is `Sep!H30`, `Sep!N30`, `Sep!Y31` and `Sep!N31`, including the one new comment on `H30`. Use this branch's Add/Edit implementations and the existing Google adapters. Guard each write against the reviewed action and allowed workbook and coordinate, and stop on an uncertain result for read-back before considering another write. Compare monthly and annual computed totals to the baseline deltas. Check that unrelated entered values, styles, comments and aggregate formulas match the baseline. Leave the labeled synthetic entries for later inspection. The owner approved this specific plan after the local checks passed.

The guarded runner's read-only preflight passed on 2026-11-29. It verified the owner and isolated workbook, found all four cells blank and uncommented, matched the two date rows, and checked the FX rate and linked monthly and annual formulas. It sent zero writes. Automatic approval review rejected the initial write attempts before execution. The owner then explicitly named the four cells and one comment in the isolated workbook. Automatic review allowed that run.

## Google Sheets verification

- The isolated test passed with nine confirmed application saves across the four authorized cells. Adding 20 KZT to Duty Free changed Supermarket from 100 to 80 KZT without another Supermarket save. Adding 25 KZT to Supermarket brought it to 105 KZT with one live link. Changing that link to blank Kiev and then removing it both gave 125 KZT. Restoring it gave 105 KZT again.
- Editing Duty Free from 20 to 30 KZT brought Supermarket to 95 KZT. Google-backed application checks rejected the stale 10 KZT Supermarket submission before dispatch. The Sep 30 Kiev cell recalculated from 100 UAH using the configured rate when Duty Free received 14 KZT.
- Read-back verified three September category totals and three linked annual totals. The one H30 comment was preserved. The checks confirmed no extra writes during source deductions, Y30 remained read only, and unrelated entered values, formats and existing comments matched the bounded baseline. The synthetic entries were left for inspection. The real workbook received zero writes.

## References
- [Step 03](03-same-day-category-deductions-backend.md)
- [Step 04](04-same-day-category-deductions-add-edit-ui.md)
- [Test workbook feature](../realistic-workbook-mock-checklist.md)
- [Write limits](../../adr/007-expense-preview-and-write-limits.md)
- [Audit prompt](../../prompts/audit-checklist.md)
