# 009 — Same-day category deductions

## Status
Accepted — 2026-11-29. After approving the six-step feature and visible referenced amount, the user explicitly approved the concrete step-02 design and this ADR with "Approve design and begin TDD (recommended)". This permits local implementation of the specified contracts and safety rules; it authorizes no live fixture mutation, publication, merge or Production release.

## Context
The owner records full receipt amounts in one category and subtracts another same-day category's entire cell through a live reference. Prior bounded read-only discovery found this existing pattern. The requested UI selects that reference and shows its current amount, without opening or writing another category. Existing Add/Edit do not yet recognise managed links or validate transitive dependency graphs.

## Decision
- Reuse existing context and Add/Edit endpoints/ports with the optional category-ID intent and server-generated observations detailed in the feature architecture. Keep controllers thin, application policy authoritative and infrastructure mechanical under ADR 001.
- One recognized same-day live deduction; preserve the primary base arithmetic/FX and avoid duplicate references. Edit may change/remove a proven link; unknown/ambiguous expressions retain exact custom editing. Convert referenced storage units through explicit existing rate configuration.
- Validate reachable configured same-day category/FX dependencies with the existing arithmetic/SUM/ROUND grammar and explicit bounds; reject self/cycles and unresolved unsafe state before a managed write. Blank category precedents are zero for formula semantics but remain empty in the UI; invalid FX/error/nonnumeric state is not zero. Allow negative net results without clamping.
- Show the selected referenced amount before submission and fresh reference detail during review. Bind reviewed dependency state to the existing version mechanisms, require deliberate review for link changes and independently recheck before a single-primary-cell plan. Preserve separate native-comment outcomes, no automatic ambiguous replay and ADR 007's remaining final-read/dispatch race.
- Add no endpoint, database, dependency, metadata, private setting or reference-cell write. Preserve old no-link commands. Omitted deduction intent preserves a link for Add and unchanged/structured Edit; an explicit custom replacement remains the complete reviewed formula and may deliberately remove its deduction without hidden restoration.

## Consequences
Later changes to the referenced daily cell recalculate the primary and existing sheet totals automatically. This can include expenses from other receipts on the same day and can produce a negative result. Unsupported or ambiguous dependency/formula patterns require existing custom editing or direct owner sheet maintenance; no claim is made about arbitrary Google formulas or future manual edits. Test fixtures and delivery require their own controlled approvals.

## References
- [Concrete contracts, budgets and semantics](../ongoing-tasks/same-day-category-deductions/feature-architecture.md)
- [Feature checklist](../ongoing-tasks/same-day-category-deductions-checklist.md)
- [Layer boundaries](001-layer-boundaries.md)
- [Preview/write limits](007-expense-preview-and-write-limits.md)
- [Edit/custom/comment policy](008-expense-cell-edit.md)
