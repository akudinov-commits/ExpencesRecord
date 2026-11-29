# 03 — Same-day category deductions — Backend

## Goal
Implement only the agreed reference read/preview/save capability, with formula and safety decisions in application.

## Track
Backend implementation; depends on accepted steps 01–02. Actual Terra worker with explicit ownership; Sol reviews/accepts.

## What Exists
- Protected Add/Edit controllers, registration/replacement use cases, bounded readers, exact writer and comment outcome handling.
- Application-owned ports and existing configured date/category/storage-currency resolution.
- Fake-port, API injection, adapter and architecture test suites.

## What to Build
- Agreed shared wire contract validation and existing endpoint extensions; keep HTTP validation/response mapping in controllers.
- Application-owned reference observation, dependency validation, complete proposed formula and approved fingerprints/rechecks.
- Recognized legacy-link reuse and one-link Add/Edit operations preserving other terms/comments; expose unsupported managed state without losing custom editing.
- Only necessary adapter/bootstrap wiring for approved ports; execute a single primary-cell plan, never a reference-cell mutation.

## Acceptance Criteria
- [x] Each behavior has observed focused RED before minimum implementation, GREEN and refactor/affected rerun evidence with exact commands in checklist Notes.
- [x] Application tests cover whole-day linking, nonempty/zero/blank references, legacy-equivalent/duplicate links, Add preservation and Edit change/remove.
- [x] Tests cover mixed storage FX, missing/error states, malformed/ambiguous formulas, wrong dates/categories, self/transitive cycles and traversal/read-budget failures under the approved policy.
- [x] Preview/save freshly authorize and reject stale agreed source/reference/dependency state; unknown dispatched writes are never automatically replayed.
- [x] API tests prove default owner protection, Origin/CSRF, closed inputs and no arbitrary workbook/range targets; responses remain no-store and private payloads stay out of logs.
- [x] Fake/adapter tests assert the referenced cell is never written and comments retain existing separate outcomes; boundary/types/lint and affected tests pass.

## References
- [Step 02](02-same-day-category-deductions-formula-design.md)
- [Feature checklist](../same-day-category-deductions-checklist.md)
- [Node recipe](../../docs/methodology/node-service.md)
- [TDD gate](../../adr/006-tdd-and-feature-scope.md)
- [Execution protocol](../../prompts/execution.md)
