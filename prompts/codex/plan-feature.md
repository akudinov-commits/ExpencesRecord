---
description: "Sol interview and feature planning; no application implementation."
arguments:
  - name: feature
    description: kebab-case feature name, if already selected
    required: false
---

> Codex only: follow [AGENTS.md](../../AGENTS.md). Claude, Copilot and other assistants retain their own role/model workflows; use their own prompts or the shared model-neutral workflow. This prompt is not a global project role mandate.

# Plan a feature — Sol

## Arguments
- **feature** (optional) — existing or proposed feature name; infer a stable name from the request if absent.

Read [session-start.md](../session-start.md), [CLAUDE.md](../../CLAUDE.md), [agent coordination](../../docs/methodology/codex-agent-coordination.md) and [task workflow](../../docs/methodology/task-workflow.md).

1. Confirm the actual coordinating model is Sol. Recover the request, prior decisions, pending approvals and relevant current implementation. Apply [Sol operating guidance](../../docs/methodology/codex-sol-guidance.md); use additional Sol agents for a bounded risk/research need, not as a default for every small task.
2. Interview only for material missing requirements. Preserve existing answers and approvals; a clear request authorizes routine decomposition. Do not invent new scope, architecture or repeated approval gates.
2a. Identify affected HTTP operations and plan the OpenAPI update and npm run docs:validate before any API test or implementation. Include response conformance in acceptance.
3. Propose the ordered feature steps, layer responsibilities, acceptance criteria, relevant risks and TDD/verification approach. Present genuinely new architectural choices for the existing human decision gate before dependent implementation.
4. If scaffolding is authorized, use `ongoing-tasks/_template` to create the named checklist, feature architecture and detailed steps within the agreed scope. Otherwise present the proposal in chat. Do not create a separate plan/task-summary file.
5. Identify bounded Terra coding/routine-execution assignments and Sol decision/review work. Prefer one worker per cohesive step, with compact handoffs and exclusive file ownership. Delegate mechanical documentation/check/screenshot/monitoring work through [routine work](terra-routine-work.md); Sol owns decisions/acceptance and controls release. Do not start coding from a planning-only request.
6. Report the proposed or recorded plan, existing decisions and actual remaining questions. Proceed to [execution.md](../execution.md) only when implementation is authorized.

Sol may edit planning/methodology documents when requested. This prompt does not authorize application code, runtime/dependency changes, credential work, spreadsheet writes, publication, merge or deployment.
