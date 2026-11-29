# 02 — Same-day category deductions — Formula design

## Goal
Agree bounded formula/reference safety and concrete backend contracts before source or interface changes.

## Track
Application/architecture design; depends on accepted step 01. Sol owns policy and architectural decisions.

## What Exists
- Application formula parsing/amount-stack/FX construction in apps/api/src/application/expense-formula.ts.
- Registration and Edit use cases, inward-owned workbook/expense ports, configured same-day targets and fresh-state fingerprints.
- Prior bounded Sep–Nov discovery found direct whole-cell Supermarket minus same-day Duty Free (алкоголь) references; it was not a full dependency audit.

## What to Build
- Detail parser-level link recognition, grouping-preserving add/change/remove, canonical duplicate detection and legacy/custom fallback using synthetic examples.
- Define direct same-day category bounds, self/cycle checks, graph traversal/read limits and fail-closed treatment of unresolved functions/indirect/external dependencies.
- Specify storage-unit compatibility and explicit configured FX direction around referenced values; define blank/zero/error/missing-rate and negative-net handling without inventing computed totals.
- Propose minimal extensions to existing Add/Edit read/preview/save contracts and application-owned ports: category IDs, current referenced amount/currency/state, dependency observations and review/fingerprint semantics.
- Agree any needed ADR extension and new contracts before step 03; retain existing authorization, single-primary-cell writes and final-read race/no-retry limits.

## Acceptance Criteria
- [x] Written synthetic examples preserve existing formulas/FX and show a whole-day live link, repeated Add without duplicate subtraction, and lossless recognized-link change/removal.
- [x] Reference canonicalization handles equivalent absolute/relative/current-sheet forms only when safe; unknown or multi-link custom expressions are not guessed or rewritten.
- [x] Explicit bounded dependency policy rejects self/cycles and unresolved unsafe state, with tests planned for transitive paths and provider/read-budget failure.
- [x] Referenced amount/currency/states and selection identity are defined without provider targets or infrastructure SDK types in the wire contract.
- [x] Freshness policy names all reviewed source/reference/dependency states, expired/changed review behaviour and remaining post-check manual-edit race.
- [x] Detailed new contracts/safety decisions are approved and recorded before coding; no new service, storage, package or December mapping activation is introduced.

## References
- [Step 01](01-same-day-category-deductions-screen-and-rules.md)
- [Architecture](feature-architecture.md)
- [Layer boundaries](../../adr/001-layer-boundaries.md)
- [Write limits](../../adr/007-expense-preview-and-write-limits.md)
- [Edit policy](../../adr/008-expense-cell-edit.md)
- [Node recipe](../../docs/methodology/node-service.md)
