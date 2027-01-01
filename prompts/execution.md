---
description: "Execute an approved feature step; TDD for every behavior change."
---

# Execution protocol

Read [session-start.md](session-start.md), [CLAUDE.md](../CLAUDE.md), the feature checklist/architecture/step and applicable recipe/ADRs first.

## Entry gate
Beyond one simple mechanical edit totaling at most three changed lines, work must belong to a named feature. Every behavior/security/architecture/dependency/formula/deployment change requires a feature regardless of size. Verify scope and dependencies before editing. Do not split work to evade tracking.

## Current tooling
Node 24.22.3 / npm 11.19.1; install with `npm ci`. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run check:boundaries`, `npm run build`, or all through `npm run check`. Vitest runs web (jsdom/Testing Library), API (Node/Fastify injection) and architecture/delivery suites. PowerShell 7 is required for bootstrap-verifier regression tests. `scripts/verify-bootstrap.ps1` checks structure, not application behavior or TDD chronology. Actual remote CI/preview execution must be verified separately.

## Classification
Classify by effect, not filename or label:

| Effect | Verification |
|---|---|
| Any behavior, including CODE, UI interaction, auth, adapter, serialization or config behavior | Mandatory observed RED → GREEN → refactor |
| Pure type-only contract with no runtime behavior | Type check; runtime serialization/validation changes require TDD |
| Pure documentation | Content, links, structure and relevant existing scripts |
| Pure mechanical rename/move/deletion | Affected existing checks; a behavior change still requires TDD |
| Visual-only styles/layout | Visual/accessibility check; interaction/state changes require TDD |
| Build/deployment harness without application behavior | Parse/build/dry-run or isolated integration verification appropriate to scope; behavior changes still require TDD |

No classification permits implementing behavior and adding its test afterward.

## Execution loop
1. Open the next unticked step and verify its dependencies, acceptance criteria and approved scope.
1a. For new, changed or removed HTTP operations, update the affected OpenAPI 3.2.1 definition in docs/api/ first. Run `npm run docs:validate` and record the method, path, contract diff and passing result in checklist Notes before writing tests or implementation. Then observe RED, implement, reach GREEN, refactor and rerun `npm run check:api` and the full gate. Review chronology from evidence.
2. For each behavior, write one focused test through the intended boundary. Run it; confirm it fails because the intended behavior is absent. Fix harness/import/type issues first and rerun to obtain a meaningful RED.
3. Record RED test identity, command and actual failure. Implement only enough to pass.
4. Run the test and observe GREEN. Refactor as useful and rerun affected tests, boundary checks and build.
5. Validate every acceptance criterion, including relevant negative cases. Never test writes against the production expense workbook.
6. Record dated evidence in checklist Notes. Mark the step `[x]` only after checks pass. Step files remain scope specifications, not logs.
7. Report completed behavior, actual checks and next step. Report blockers truthfully and leave blocked steps incomplete.

For nonbehavioral work, record why TDD does not apply and the actual checks used. Do not fabricate test counts or claim documentation enforces test ordering automatically.

## Evidence format
```text
Step / behavior:
OpenAPI first: affected server, method/path, reviewed definition change and docs:validate result before RED, or why unrelated.
RED: test identifier; exact command; expected missing behavior; observed failure
GREEN: exact command; actual result
REFACTOR: change or none; rerun result
Other checks: command/result or reason not applicable
```
An unrun test, missing dependency or compilation error alone does not establish behavior RED. A passing suite alone does not establish TDD.

## Scope and completion
Do not add/reorder/expand steps, interfaces, dependencies or architecture outside the approved plan. Reuse existing approval; seek a decision only for genuinely new scope. No unrelated cleanup or separate task summaries. Commit naturally only when authorized; no phase-per-test commits.

On completion, run affected checks, verify acceptance criteria, report actual results and deferred choices, and wait for human review before archiving the checklist/folder pair. No merge or deployment is implied.
