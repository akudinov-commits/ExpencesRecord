# 01 — Sol and Terra agent workflow — Roles and handoffs

## Goal
Document the approved responsibility split and a verifiable delegation/review contract.

## Track
Documentation and methodology; Sol-owned, no application behavior.

## What Exists
- `CLAUDE.md`, its Copilot mirror and `AGENTS.md` define project rules without model-specific ownership.
- Existing task/execution rules require feature tracking, observed TDD for behavior and explicit architectural/delivery authorization.
- The user approved Sol coordination and Terra coding with subagents.

## What to Build
- Canonical role contract and `docs/methodology/agent-coordination.md` covering actual model selection, self-contained handoffs, ownership, observation, evidence and acceptance.
- Explicit rules for shared files, pending approvals, model/tool limitations and no inferred external authority.
- Prospective adoption without relabeling historical work or inventing agent evidence.

## Acceptance Criteria
- [x] Content review confirms Sol owns planning/architecture/observation/audit/control and Terra owns bounded coding/tests with existing TDD.
- [x] Model routing uses the actual runtime selector; Terra overrides require a self-contained handoff with `fork_turns="none"` in the current tool.
- [x] Handoff/report and file-ownership rules preserve scope, secrets, layer boundaries and existing approval gates.
- [x] Sol independently checks actual changes/evidence before acceptance; model unavailability is reported without silently substituting Sol for coding.

## References
- [Feature architecture](feature-architecture.md)
- [Canonical rules](../../CLAUDE.md)
- [Task workflow](../../docs/methodology/task-workflow.md)
