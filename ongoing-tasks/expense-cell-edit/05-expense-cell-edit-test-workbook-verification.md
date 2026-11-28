# 05 — Expense cell Edit — Verify editing in the isolated test spreadsheet

## Goal
Verify editing in the isolated test spreadsheet.

## Track
integration / security / preservation

## What Exists
Local edit implementation/tests, unchanged production real workbook and the separate multi-month synthetic workbook used by Preview.

## What to Build
- Prepare a concrete bounded synthetic setup for review before any live fixture writes: selected cells/formulas, at least two comments on one cell and explicit before/after expectations. Do not treat scaffolding as permission to mutate either workbook.
- After authorized fixture setup, save a fresh private baseline and exercise structured mixed-FX replacement, custom-text correction, latest-comment update and unchanged older-comment/reply anchors/content.
- Verify actual Google calculations/totals, unrelated-cell/format preservation, read-only previews and final-read conflicts after a controlled manual change/new latest comment. Test faults synthetically; do not induce unknown writes against real data.
- Run npm run check, documentation/link/mirror/privacy checks and relevant mobile/accessibility checks. Record which evidence is local, provider integration, browser or physical iPhone.

## Acceptance Criteria
- [x] Exact fixture mutation scope is reviewed before writes; real expense workbook receives no test mutations.
- [x] Authorized test edits replace the intended contents and update the intended latest comment; Google totals/FX recalculate as expected.
- [x] Before/after read-back preserves older comments/replies, unrelated values/formulas/styles, workbook structure and aggregate definitions.
- [x] Stale-cell/new-latest-comment/security/partial/unknown paths have appropriate evidence without blind mutation replay.
- [x] Full required checks and privacy scans pass; evidence and unperformed physical-device/provider checks are explicit.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Execute after step 04 passes its recorded acceptance checks; retain any explicit design/publication gates above.
