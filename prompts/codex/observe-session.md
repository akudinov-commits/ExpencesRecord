---
description: "Sol observes and controls assigned coding work without accepting unverified results."
arguments:
  - name: feature
    description: kebab-case feature name
    required: true
---

> Codex only: follow [AGENTS.md](../../AGENTS.md). Claude, Copilot and other assistants retain their own role/model workflows; use their own prompts or the shared model-neutral workflow. This prompt is not a global project role mandate.

# Observe and control a session — Sol

## Arguments
- **feature** — feature checklist and folder under `ongoing-tasks/`.

Read [session-start.md](../session-start.md), [agent coordination](../../docs/methodology/codex-agent-coordination.md), [Sol operating guidance](../../docs/methodology/codex-sol-guidance.md), the feature/step and existing assignment Notes. Use an actual Sol model; this prompt does not change models.

1. Identify the actual branch/revision/diff, assigned Terra agent/model, owned files, current scope/ACs, existing approvals, pending gates and worker status. Recover existing workers before spawning replacements.
2. Observe messages, status, changed files and actual check output. Confirm meaningful behavior RED precedes implementation, scope/layer/security constraints hold, and file ownership prevents conflicts. Observation does not expose hidden reasoning.
3. Delegate routine check execution, screenshots, read-only monitoring and mechanical drafts to the same Terra worker. Review meaningful checkpoints and request missing evidence when needed; avoid one coordination turn per command or bulk-log copying. Continue Sol planning/review while it runs and keep user updates meaningful.
4. If drift/conflicts/blockers appear, stop affected work, inspect the state and correct the handoff within authorization. Ask the user only for genuinely new decisions required by existing rules. Do not overwrite another writer, invent approval, or repeat an external mutation.
5. On handback inspect actual diff/tests/evidence; use one Sol acceptance review for ordinary UI/docs. Use additional bounded read-only Sol review for authentication, formulas, spreadsheet-write policy and Production release risks. Apply [audit-checklist.md](../audit-checklist.md) read-only when needed. Terra makes scoped corrections; independently rerun affected checks only for changes, failures, stale/missing evidence or a specific risk. Do not repeat the final full suite merely because a different agent is reviewing it.
6. Approve assignment/result evidence in existing checklist Notes; Terra may draft explicitly assigned mechanical updates with one writer per file. Only Sol ticks accepted, fully verified steps; leave pending gates explicit. Distinguish worker execution, independent checks, remote verification and owner review in the user report.

This prompt grants no commit/push/merge, spreadsheet, credential, cloud or deployment authority. Sol controls such operations only within existing explicit user authorization.
