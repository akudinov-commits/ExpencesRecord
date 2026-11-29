# 02 — Sol and Terra agent workflow — Instructions and verification

## Goal
Make the approved role contract consistent at every active workflow entry point and verify the documentation change.

## Track
Documentation and methodology; Sol-owned. Depends on step 01.

## What Exists
- Canonical role/handoff contract from step 01.
- Session/execution/scoping/continuation/audit prompts, task and feature recipes, review rules and indexes.
- Existing documentation link/mirror verifier.

## What to Build
- Align active instructions and add reusable planning, Terra implementation and Sol observation prompts.
- Keep scope-task and audit read-only; continuation recovers running assignments and existing authorization.
- Distinguish unchecked in-progress/awaiting-review steps from not-started work.
- Verify actual structure, local links, mirror bytes, role consistency and Markdown-only changes; obtain independent read-only review.

## Acceptance Criteria
- [x] Entry points and relevant prompts assign implementation/evidence to Terra and acceptance/control to Sol consistently.
- [x] New prompts are linked from the index and preserve existing scope, TDD and authorization rules.
- [x] Audit/continuation recognize partial work and pending gates without replaying completed external mutations or accepting unchecked work.
- [x] Actual link/structure/mirror/diff checks pass; no application, cloud or spreadsheet changes occur and no behavior RED/GREEN evidence is fabricated.
- [x] Independent Sol review findings are resolved and actual evidence is recorded in checklist Notes before completion.

## References
- [Step 01](01-sol-terra-agent-workflow-roles-and-handoffs.md)
- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
- [Audit prompt](../../prompts/audit-checklist.md)
