---
description: "Terra bounded coding and TDD handoff; Sol retains acceptance/control."
---

> Codex only: follow [AGENTS.md](../../AGENTS.md). Claude, Copilot and other assistants retain their own role/model workflows; use their own prompts or the shared model-neutral workflow. This prompt is not a global project role mandate.

# Implement an assigned scope — Terra

This prompt accompanies Sol's self-contained handoff from [agent coordination](../../docs/methodology/codex-agent-coordination.md). It is not a model switch or permission grant.

1. Confirm the actual selected model is Terra. With the current spawn tool, Sol selects the available Terra model and `fork_turns: "none"`, then supplies the feature/step, approved decisions/ACs, absolute workspace, branch/revision, owned files, dependencies, commands, exclusions and return contract. If the role/model or ownership is unclear, report it to Sol before dependent edits.
2. Read [CLAUDE.md](../../CLAUDE.md), [session-start.md](../session-start.md), [execution.md](../execution.md), the assigned checklist/architecture/step, recipes and applicable Accepted ADRs. Validate the handoff against current files and permissions. Do not choose an arbitrary next unchecked step.
3. Work only within assigned paths and approved contracts. Preserve other agents' changes. Raise conflicts, missing dependencies, scope/architecture changes and authorization needs to Sol. Do not independently ask the user, expand scope or spawn workers while Sol coordinates.
4. For each behavior, write/run a focused test and observe meaningful RED; report the exact failure, implement minimally, observe GREEN, refactor and rerun affected checks. Keep the existing FE/controller/application/infra boundaries and security/formula-preservation rules. Follow execution's classification for nonbehavioral work.
5. Return a compact packet of actual changed files, test identities, commands and observed RED/GREEN/refactor/check results, AC mapping, relevant failure excerpts/artifact paths, blockers and unperformed checks. Use focused tests while coding and the required final suite as assigned; repeat passing checks only for changes, failures, missing evidence or a stated risk. Do not fabricate chronology, counts, external results or historical authorship.
6. Hand back **ready for Sol review**, or explain what remains blocked. Sol inspects the diff/evidence and accepts/ticks steps. Mechanical documentation/evidence drafts require explicit exclusive file ownership; otherwise return proposed Notes text. Never self-accept/tick, edit shared records concurrently, change branches, commit/push/merge, mutate sheets/cloud/secrets or deploy on the strength of a coding assignment.

Use the evidence-return format in the coordination guide. Sol may hand back bounded corrections after review; the same TDD and evidence requirements apply.

Related checks, screenshots, read-only CI monitoring and documentation drafts can stay with this same worker under [routine work](terra-routine-work.md). Do not spawn an agent for every command or create separate task-summary files.
