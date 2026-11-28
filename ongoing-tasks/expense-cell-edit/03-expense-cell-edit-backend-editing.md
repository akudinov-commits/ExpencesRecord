# 03 — Expense cell Edit — Implement protected backend editing with TDD

## Goal
Implement protected backend editing with TDD.

## Track
backend / application / infrastructure

## What Exists
Approved step-02 contracts and existing Google owner/session/Origin/CSRF protection, year/month/category/FX mappings, bounded reads, writer and add-flow tests.

## What to Build
- First write/run focused behavioral tests and record intended RED for edit snapshot, lossless recognition/custom validation, latest-comment retrieval/selection, preview/replacement planning and stale state.
- Implement the approved application-owned editing use cases and policy; controllers only validate HTTP shape/delegate/map results, adapters only read raw provider state/execute the exact plan and bootstrap wires approved ports.
- Read the original formula/scalar/current calculated value and latest cell comment; validate structured/custom proposals and preserve mapped FX/native-currency meaning and sheet formatting/aggregates.
- Freshly re-resolve authorized cell/comment state before commit; reject formula/manual-edit/comment identity/content changes. Respect comment permissions, unchanged components, partial/unknown outcomes and no automatic replay of dispatched writes.
- Run GREEN/refactor/affected suites and Add/auth regressions. Keep financial snapshots and comment text out of diagnostics/client persistence.

## Acceptance Criteria
- [x] Meaningful RED -> minimal implementation -> GREEN -> refactor/rerun evidence is recorded for every backend behavior.
- [x] Structured and custom paths follow approved validation; malformed/disallowed proposals fail before the permitted write boundary.
- [x] Anonymous/wrong-owner/Origin/CSRF/invalid-target requests fail; no browser-supplied workbook/cell/comment address bypasses application selection.
- [x] Only the selected expense cell and approved latest comment can change; older comments/replies, formulas outside the target, styles and totals are preserved.
- [x] Stale formula/latest-comment changes reject with fresh review; timeout, denied-comment and partial-save outcomes are truthful and never blindly retried.
- [x] Existing Add behavior, protected routes, default disabled-write handling and layer boundaries retain passing regression coverage.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Execute after step 02 passes its recorded acceptance checks; retain any explicit design/publication gates above.
