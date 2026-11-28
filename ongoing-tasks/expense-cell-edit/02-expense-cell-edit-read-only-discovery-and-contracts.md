# 02 — Expense cell Edit — Inspect formulas/comments and agree safe editing contracts

## Goal
Inspect formulas/comments and agree safe editing contracts.

## Track
discovery / application architecture

## What Exists
The add-only ExpenseRegistration, restricted arithmetic parser, bounded SheetReader, insert-only ExpenseWriter and Accepted ADRs 003/007. No edit snapshot/preview/commit or existing-comment read/update contract exists.

## What to Build
- Inspect representative original expressions, latest-cell-comment anchors/identity/timestamps/permissions and provider update behavior read-only; verify current official Google documentation during execution. Keep private source data outside Git and do not copy real financial values into tests.
- Define lossless structured recognition separately from custom-formula admissibility. Agree supported syntax/reference/function policy, validation of edited custom text and error reporting before any custom write; a textbox, balanced parentheses or API acceptance alone is not proof of a valid safe formula. Do not promise a calculated proposed total without a verified capability.
- Resolve latest-comment ordering/ties, replies/resolved/deleted threads, edit rights and empty/absent-comment behavior. Preserve older comments/replies and target the exact latest cell-bound comment; never silently substitute an older comment when the latest cannot be edited.
- Detail the minimum inward-owned use cases/ports, protected transport/client DTOs, snapshot/fingerprint coverage, replacement/write plan and truthful separate expense/comment outcomes. Bind target to configured date/category and current latest-comment identity/content/state; reject stale or retargeted commands.
- Obtain approval of the concrete contracts and any necessary editing ADR/ADR-007 extension before step 03. No new service, store, DI boundary or dependency is selected by this scaffold.

## Acceptance Criteria
- [x] Sanitized discovery establishes supported structured/custom cases and native comment read/update feasibility; all real workbook access remains read-only.
- [x] Custom validation limits and reference/function policy are explicit, approved and compatible with the requested custom editor; unsupported structured parsing alone does not hide that editor.
- [x] Latest comment selection, permissions, empty/no-comment behavior and preservation of older comments/replies are specified.
- [x] Exact target/fresh-read/conflict semantics, endpoint/DTO/port changes, separate failure/unknown outcomes and security checks are approved before code.
- [x] Synthetic examples cover recognized, opaque/manual, malformed and mixed-FX expressions without importing private financial data.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Execute after step 01 passes its recorded acceptance checks; retain any explicit design/publication gates above.
