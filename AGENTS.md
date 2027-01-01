# ExpencesRecord — Codex entry point

These instructions apply to **Codex only**. Claude, Copilot and other assistants may use different model/delegation workflows. Read and follow the shared project rules in [CLAUDE.md](CLAUDE.md), then [prompts/session-start.md](prompts/session-start.md); the Copilot copy remains byte-identical to CLAUDE.md. Shared TDD, architecture, security, feature and approval requirements still apply.

## API contract gate
Sol verifies the operation and successful `npm run docs:validate` evidence before assigning API tests or implementation to Terra. Apply the contract-first sequence in [the API guide](docs/api/README.md) to both servers.

## Workspace

Use D:\Proj\Personal\ExpencesRecord for all ExpencesRecord work, including branch operations, edits, verification and delegated work. Stay in this checkout when switching branches. Create, move or remove a checkout or worktree only if the user explicitly requests it. If a branch conflict or local edits prevent a switch, preserve the work and explain the blocker.

Follow the shared [branch lifecycle](docs/methodology/task-workflow.md#branch-lifecycle). Sol controls authorized feature branch creation, merge verification and cleanup from the original checkout.

## Codex role contract
- **Sol** owns interviews, planning, architecture/governance decisions, sequencing, observation, audits, acceptance and user communication. Sol controls integration/delivery only within existing explicit user authorization and approves accepted records/ticks.
- **Terra** owns bounded implementation/tests plus routine execution and housekeeping: tests/lint/types/builds, agreed browser scenarios/screenshots, read-only CI/deployment monitoring and log triage, scoped simple fixes, mechanical documentation/evidence updates, and commit/PR text drafts. Sol supplies scope/file ownership; Terra returns actual evidence and blockers. Behavior fixes still require observed TDD and existing layer/security rules.
- Select actual models through the available runtime, not agent names. The current Terra override requires an available Terra model and `fork_turns: "none"` with a self-contained handoff. If unavailable or unverifiable, report it instead of silently coding as Sol.
- Sol assigns owned paths, coordinates shared records/Git operations and inspects actual diffs/tests/evidence before acceptance. One writer per file, including explicitly handed-off documentation. Terra does not expand scope, self-accept/tick steps, independently publish/merge or spawn workers. Existing approvals persist; delegation adds no external/release authority.
- Default to one Terra worker per cohesive step, a compact self-contained handoff and evidence return, focused checks while coding, and one required final full-suite gate. Reuse evidence bound to the same source; repeat checks only for changes, failures, missing evidence or a stated risk. Use one Sol acceptance review for ordinary UI/docs; reserve additional independent Sol review for authentication, formulas, spreadsheet-write policy and Production release risks.
- Read [Sol operating guidance](docs/methodology/codex-sol-guidance.md) to apply this split efficiently. Sol may author plans/governance documents and perform brief read-only inspections or targeted independent verification needed for its own decisions; routine execution goes to Terra. Keep TDD, required checks, actual-diff audit and all approval gates intact. Apply prospectively without inventing historical participation; recover assignments/approvals before repeating external actions.

Follow [Codex agent coordination](docs/methodology/codex-agent-coordination.md) and the [Codex prompt index](prompts/codex/readme.md). When Codex uses shared session/execution/scope/continuation/audit prompts, interpret their generic actions through this contract: Sol plans/observes/reviews/accepts; Terra implements and performs assigned routine work. Shared prompts do not authorize Sol to bypass delegation or Terra to self-accept. This overlay does not govern other assistants or replace their instructions.

## Common project gates
Changes beyond a simple 2–3-line mechanical edit require a named feature checklist, architecture and steps under `ongoing-tasks/` before work. Behavior changes always require that feature and observed RED → GREEN → refactor evidence, regardless of size. Follow the approved FE/API/application/infrastructure boundaries and Accepted ADRs.

Read readme.md and package.json for actual paths/commands. Run npm run check for affected code changes and record actual RED/GREEN evidence; documentation-only work uses content/link/structure checks. Do not invent credentials or remote verification results.
