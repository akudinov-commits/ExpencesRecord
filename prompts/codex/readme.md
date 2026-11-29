# Codex-only operator prompts

These prompts apply only to Codex under [AGENTS.md](../../AGENTS.md) and [Codex agent coordination](../../docs/methodology/codex-agent-coordination.md). Sol owns planning/observation/audit/acceptance/control; Terra owns bounded coding/tests and routine execution/housekeeping. Apply [Sol operating guidance](../../docs/methodology/codex-sol-guidance.md) to reduce duplicate work while preserving gates. Claude, Copilot and other assistants use their own role/model instructions. Prompt names and contents do not switch the actual model.

| When | Prompt | Arguments/context |
|---|---|---|
| Plan/interview/scaffold within authorization | [plan-feature.md](plan-feature.md) | optional `feature=...` |
| Implement a bounded Terra assignment | [terra-implementation.md](terra-implementation.md) | self-contained Sol handoff |
| Run checks/screenshots/monitoring or draft mechanical documentation | [terra-routine-work.md](terra-routine-work.md) | owned paths, allowed commands and evidence contract |
| Observe/review/control coding work | [observe-session.md](observe-session.md) | `feature=...` |

Start with shared [session-start.md](../session-start.md) and [execution.md](../execution.md); apply the Codex role contract to their generic agent actions. Shared [scope-task.md](../scope-task.md) and [audit-checklist.md](../audit-checklist.md) remain read-only and are Sol-owned in Codex. [continue-session.md](../continue-session.md) recovers actual state/assignments before resuming. Existing approvals and common TDD, layer/security and feature rules persist.
