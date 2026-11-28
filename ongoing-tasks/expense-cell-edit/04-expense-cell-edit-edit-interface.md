# 04 — Expense cell Edit — Build the Edit interface with TDD

## Goal
Build the Edit interface with TDD.

## Track
frontend / typed client

## What Exists
Approved mockups/contracts, reusable controls/tokens, Add/Review orchestration, recorded-expense note, same-origin client and implemented backend editing.

## What to Build
- First write/run interaction/client tests for the intended missing Edit entry/action/load/mode states before implementation.
- Add Edit at the selected date/category's recorded-data note; load an explicit fresh edit snapshot and distinguish empty, numeric zero, unavailable and unparseable states.
- Reuse existing controls for recognized amounts/FX currencies, exact custom formula text, optional latest-comment editor, Back/Cancel and review. Backend remains authoritative for parsing/classification/FX/validation.
- Display original current total/formula/comment and proposed content, preserve older comments, and show meaningful save/conflict/permission/partial/unknown outcomes. Disable in-flight actions and guard stale date/category responses.
- Refresh recorded/monthly context after known saving, retain user input on validation/conflict errors as agreed and keep drafts/CSRF/comment data in memory only. Run GREEN/refactor plus Add/theme/mobile regressions.

## Acceptance Criteria
- [x] Every UI/client behavior has observed focused RED/GREEN/refactor evidence; shared UI stays free of expense/provider policy.
- [x] The entry action and structured/custom editors match approved mockups, handle loading/error/zero cases and present exact unparseable formulas as text.
- [x] Only the latest comment is offered for editing; old comments/replies cannot be modified through the screen.
- [x] Review, cancel, double-tap prevention, asynchronous target changes and stale-state recovery are tested without hidden mutations/retries.
- [x] Saving outcomes and post-save totals/context are truthful; malicious formula/comment text renders safely and no financial draft/token is persisted.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Execute after step 03 passes its recorded acceptance checks; retain any explicit design/publication gates above.
