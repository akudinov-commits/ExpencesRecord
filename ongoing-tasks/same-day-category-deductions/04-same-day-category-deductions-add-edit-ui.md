# 04 — Same-day category deductions — Add/Edit UI

## Goal
Implement the approved optional selection and live referenced-amount display within existing Add/Edit screens and review.

## Track
Frontend implementation; depends on accepted steps 01–03. Actual Terra worker; Sol controls scope and accepts.

## What Exists
- apps/web/src/features/expenses/ and features/expense-edit/ own memory-only drafts, preview/review and outcome/recovery.
- apps/web/src/api/expenses.ts and expense-edit.ts provide central typed transport.
- Existing shared controls/themes and same-day selected-category recorded-data observations.

## What to Build
- Deduct category control and compact selected-reference amount/currency/state display; reuse shared primitives and agreed read contracts.
- Update draft/client handling and selection invalidation so late responses cannot attach another date/category's amount or link to the current draft.
- Preserve recognized links while adding; support deliberate add/change/remove during Edit, including link-only changes to existing content.
- Show referenced category/observation and complete server proposal on review; preserve Back, Settings/Home, busy locks, comments and truthful outcomes.

## Acceptance Criteria
- [x] Observed interaction RED precedes each UI behavior, followed by GREEN/refactor and affected-suite evidence.
- [x] Selecting a deduction displays its current amount and storage currency before Submit, including valid zero; blank/loading/error are distinct and accessible.
- [x] Date/primary/deduction changes invalidate stale reads and previews; rejected or late responses cannot overwrite current state.
- [x] No automatic category opening or reference-cell write occurs; repeated Add preserves one link and Edit safely changes/removes only recognizable links.
- [x] Review clearly identifies the whole-day live deduction and displayed current amount; new/change/remove requires confirmation with draft-preserving Back.
- [x] Same design works at phone widths in light/dark; existing no-link entry, custom editing, comments, navigation, auth and unknown-outcome protections regressions pass.

## Verification

- Terra's final frozen web run passed 21 files and 190 tests. Typecheck, lint and whitespace checks passed. Sol reviewed the final Add/Edit source and contract tests in one pass.
- In addition to the initial RED/GREEN evidence in the feature checklist, the observed interaction failures covered link-only Edit, Add review with a missing server warning, unavailable Edit selection, a mismatched preserved Add reference, guidance for unsafe/custom formulas, the negative total warning and the changed-link review label. Each passed after its focused fix. Later regression tests for removal, stale selection and invalid response data supplement that evidence.
- The built React app passed synthetic browser checks at 320 px and 390 px in both themes. Sol inspected both 320 px themes and accepted this step with the full repository check. Physical iPhone and Safari checks are outside this evidence.

## References
- [Step 01](01-same-day-category-deductions-screen-and-rules.md)
- [Step 03](03-same-day-category-deductions-backend.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Write limits](../../adr/007-expense-preview-and-write-limits.md)
- [Execution protocol](../../prompts/execution.md)
