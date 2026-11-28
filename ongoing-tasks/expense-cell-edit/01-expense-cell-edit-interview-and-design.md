# 01 — Expense cell Edit — Interview and approve the Edit design

## Goal
Interview and approve the Edit design.

## Track
design / frontend

## What Exists
Existing Add/Review screens, recorded-expense note, reusable Apple-inspired/teal controls and Options appearance. The user has already selected structured editing when lossless, exact custom-text editing otherwise and latest-cell-comment-only editing.

## What to Build
- Produce Edit-entry, structured-row, custom-text, latest-comment, review, conflict and outcome mockups using the existing design system.
- Carry forward existing decisions; agree remaining interaction details: per-term currencies for mixed formulas, mode switching, unsaved changes, fixed selected-cell identity, scalar/zero handling, empty edits and no-comment behavior.
- Keep optional comments and Back/Cancel; show the actual current cell total and original/proposed content during review. Preserve the original formula on opening/canceling and explain any intentional replacement before Save.
- Agree source/test layout and UX before implementation; custom validation and native-comment feasibility are resolved in step 02 before backend changes.

## Acceptance Criteria
- [x] User-approved mockups cover both editing modes with the same/similar Add design and accessible mobile controls.
- [x] Only recognizable lossless amount/FX structures become rows; opaque/manual expressions remain directly editable as their exact original formula text.
- [x] Latest-comment-only editing is retained; deleting comments/clearing a cell, comment creation when absent and mode-switch/reset behavior are explicitly decided or excluded before implementation.
- [x] Save requires deliberate review; cancellation performs no write and does not silently reinterpret financial content.

## References
- [Feature checklist](../expense-cell-edit-checklist.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Authentication](../../adr/003-google-authentication-and-access.md)
- [Preview/write limits](../../adr/007-expense-preview-and-write-limits.md)
- [React recipe](../../docs/methodology/react-ui.md) / [Node recipe](../../docs/methodology/node-service.md)
- Step-01 design approved on 2026-11-28 with optional first-comment creation when none exists; decisions/evidence are recorded in the checklist and feature-architecture.md. Detailed contract approval remains step 02.
