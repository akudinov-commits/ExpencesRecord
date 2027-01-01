# 06 — OpenAPI contracts — Adopt contract-first TDD

## Goal
Make the order explicit across planning, implementation and review.

## Track
Governance

## What Exists
AGENTS.md, CLAUDE.md, .github/copilot-instructions.md, ai-workflow.md, prompts/, docs/methodology/, ongoing-tasks/_template/ and readme.md.

## What to Build
- Require the affected operation and validated definition before programming. Record contract evidence before RED, then GREEN and refactor. Cover changed and removed operations. Document the local viewer and checks.

## Acceptance Criteria
- [ ] Walk through a sample endpoint change in the template and confirm the contract gate comes before the first failing behavior test. Verify links and byte-identical shared mirrors.
- [ ] Review final diff and evidence, document any limits of automated coverage and retain records for human review.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: [Enforce contract checks](05-openapi-contracts-checks.md) must be accepted first.
