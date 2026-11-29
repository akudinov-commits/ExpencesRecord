# Codex-only Sol and Terra coordination

This protocol applies **only to Codex**. Claude, Copilot and other assistants may use different models and delegation instructions. Read the authoritative Codex role contract in [AGENTS.md](../../AGENTS.md), the shared project rules in [CLAUDE.md](../../CLAUDE.md), then [session start](../../prompts/session-start.md) and [execution](../../prompts/execution.md). Apply the Codex contract to generic agent actions in shared prompts; those prompts do not switch models or replace this overlay. This protocol applies prospectively; preserve historical authorship, test evidence and approvals as recorded.

## Responsibilities
| Work | Owner |
|---|---|
| Interview, requirements, ordered plan, proposed architecture and decisions | Sol, with the existing human decision gates |
| Feature/step/ADR/governance decisions and user communication | Sol; Terra may draft assigned mechanical updates |
| Bounded implementation, tests, fixes and refactors | Terra |
| Routine tests/lint/types/builds, browser scenarios/screenshots and read-only CI/log collection | Terra by default; Sol chooses scope and audits evidence |
| Mechanical documentation/evidence and commit/PR text drafts | Terra within explicit file ownership; Sol reviews/accepts |
| Observation, sequencing, file ownership, integration and scope control | Sol |
| Review/audit, acceptance evidence and checklist completion | Sol |
| Authorized integration/release actions and delivery acceptance | Sol; only within the user's existing authorization |

Terra implements source/tests/runtime/build code and performs bounded routine verification/housekeeping within an approved assignment. The same TDD and layer rules apply to behavior, regardless of file type. Follow [Sol operating guidance](codex-sol-guidance.md) for compact assignments, evidence reuse and review depth. Sol may author plans/governance and perform brief inspections/targeted independent verification for its own decisions; routine execution and mechanical documentation default to Terra. Governance-only tasks do not require an unnecessary coding worker. Do not hide product implementation in a Sol helper to bypass delegation.

## Select the actual model
- Use a Sol model for the coordinating session and independent planning/review agents, and a Terra model for coding/routine-execution workers. Consult the actual tool/runtime model catalog; current examples are `gpt-6.2-sol` and `gpt-6.1-terra`, not permanent version requirements.
- Select the worker model in the tool invocation. An agent name, role prompt or Markdown file does not change its model or the active session's model. Never claim an unverified switch happened.
- With the current `collaboration.spawn_agent` tool, a full-history fork inherits the parent's model and cannot take a model override. To start Terra from Sol, specify the available Terra model and `fork_turns: "none"`; send the self-contained handoff below. Independent Sol reviewers may inherit the Sol parent.
- If the actual model family is unavailable, cannot be selected, or routing cannot be verified, report the limitation and continue independent Sol planning/review/documentation. Leave dependent coding pending until the user supplies an appropriate session or agrees an alternative. Do not silently substitute Sol for Terra coding.
- Tools may differ across environments. Preserve the role split using verified model selection in that environment; do not invent a spawn API. A manually selected Terra session uses the same bounded handoff and evidence return.

## Sol handoff to Terra
Use [terra-implementation.md](../../prompts/codex/terra-implementation.md) for code/TDD or [terra-routine-work.md](../../prompts/codex/terra-routine-work.md) for routine execution. Default to one Terra worker per cohesive step; reuse it for bounded corrections. Send enough context to work without inherited chat history:

```text
Role/model: Terra worker; coding or routine task; actual selected model; Sol coordinator
Feature/step: checklist, architecture, exact step and relevant recipe/ADR paths
Approved goal: behavior and acceptance criteria; decisions already approved
Workspace: absolute repository/worktree path, branch and starting revision/state
Ownership: exact writable files/directories; shared files reserved to Sol/others
Constraints: FE/controller/application/infra boundaries; existing patterns
Authorization: existing permissions, exclusions, external writes/releases prohibited
Dependencies: completed prerequisites, relevant code/contracts and known failures
Verification: focused RED/GREEN requirements, exact relevant commands/checks
Return: changed files, actual results, blockers/risks and ready-for-review status
Stop/escalate: scope/architecture changes, conflicts, missing authority/tools
```

Terra still reads canonical rules, session/execution prompts, the feature and applicable recipes/ADRs. A brief cannot override them. Never include credentials, private workbook identifiers or production financial fixtures in handoffs or logs. Reference ignored configuration by name without copying its contents.

Existing approval authorizes routine assignments inside the agreed feature. Do not ask the user to approve each agent or RED/GREEN cycle. Terra raises questions and scope changes to Sol; Sol resolves routine choices or asks the user only when an existing rule requires a genuinely new decision. Terra does not expand the plan, authorize itself, spawn additional workers or independently publish/merge. Sol explicitly coordinates any additional delegation.

## File ownership and integration
- One active writer per file. Use disjoint file ownership for parallel work; serialize changes to shared files. Shared agent directories are not isolated worktrees.
- Sol controls shared feature Notes/checklists, governance and Git/index/integration operations. Terra may draft expressly assigned mechanical documentation/evidence updates with exclusive file ownership, but cannot make decisions, self-accept or tick completion. Otherwise return proposed Notes in the handback; never edit shared records concurrently. Sol reviews and approves accepted records.
- Sol coordinates branch use and integration inside the checkout specified in AGENTS.md. Do not switch/reset/stash another worker's tree, overwrite its changes or start duplicate workers after a reset. Do not commit, push, merge or change branches from a coding assignment unless Sol has explicitly assigned an already-authorized operation; normal delivery remains Sol-owned.
- Record agent/task ID, actual selected model, feature/step, branch/revision, owned paths, assignment state and evidence in existing checklist Notes. Update when ownership or status changes; runtime status alone is not the durable record. No separate task-summary files.

## Observe and control
Use [observe-session.md](../../prompts/codex/observe-session.md). Sol observes messages, agent status, diffs and test/check output; it cannot inspect hidden reasoning. Check that work still fits the approved step and file ownership, that meaningful RED precedes behavior implementation, and that blockers arrive promptly. Keep user updates concise and meaningful during sustained work.

If work drifts, stop the affected assignment, inspect its actual changes, narrow or correct the handoff, then resume. Preserve authorized work and other writers' changes. External writes, secret uploads, consent, deployment, merge and Production operations still need their existing authorization; a coding task grants none. Do not replay completed mutations during observation or continuation.

## Terra evidence return
```text
Feature/step, agent/model, branch and reviewed working state/revision:
Changed files and behavior:
RED: test identity; exact command; intended missing behavior; observed failure
GREEN: exact command and actual result
REFACTOR: changes or none; actual rerun result
Other checks: commands/results; pre-existing failures; checks not run and why
Acceptance criteria: implementation/test mapping, remaining gaps
Decisions/blockers/risks: conflicts, scope questions, external actions not performed
Status: ready for Sol review / blocked / partially implemented
```
Report observations, not reconstructed test chronology. A compilation/import failure alone is not behavior RED. If evidence is missing, say so. A final passing suite or Terra's declaration of completion does not establish TDD or acceptance. Nonbehavioral work uses the classification and checks in execution; never invent RED/GREEN evidence for Markdown or visual-only work.

## Sol review and acceptance
Inspect the actual diff and corresponding tests/check output, not only the worker's summary. Verify approved scope/ACs, layer separation, authorization/input checks, formula preservation, privacy and relevant integration risks. Check evidence against the actual working state/revision; invalidate affected conclusions when subsequent changes alter it. Default to one Sol acceptance review for ordinary UI/docs; use an additional bounded read-only Sol reviewer for authentication, formulas, spreadsheet-write policy and Production release risks. Resolve findings with a scoped Terra correction and review affected findings.

Use focused checks during implementation and one required final full-suite gate as the approved feature specifies. Run additional independent checks only when changes, failures, stale/missing evidence or a stated risk warrant them. Reuse identified current evidence for unchanged content; an extra model/agent does not itself justify repeating a full suite. Distinguish worker execution, independent checks, remote checks and unperformed manual review. Delegating execution does not weaken TDD, required checks or review gates.

Only Sol records accepted evidence and ticks completed checklist steps. An unchecked step may be not started, in progress, implemented awaiting verification, or awaiting an owner/environment gate. Audit the implemented parts without treating a pending gate as completion or undocumented work. Missing required checks/gates leave the step unchecked. Human review still precedes archiving; commit/push/merge/deployment each stay within existing explicit authorization.

## Continue after a break
Use [continue-session.md](../../prompts/continue-session.md). Recover branch/worktree/diff, feature Notes, existing user approvals, actual check/deployment evidence and active workers before assigning more work. Sol resumes coordination; Terra resumes only the handed-off coding scope. Do not silently adopt a next feature, duplicate running work, relabel historical implementation as Terra work, or repeat a live mutation because its earlier tool output is absent from context.
