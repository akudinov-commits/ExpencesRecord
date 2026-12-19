# Sol operating guidance — Codex only

Use [AGENTS.md](../../AGENTS.md) and [agent coordination](codex-agent-coordination.md). This is a working checklist for Sol, not a model switch or an instruction to Claude/Copilot. Aim to reduce duplicate model work; no fixed credit saving is promised.

## Before assigning work
1. Recover the request, existing approvals, active feature/step, actual branch/diff and running assignments. Read required rules once per session; revisit relevant changes instead of repeatedly rereading unchanged history.
2. Sol decides requirements, plan, architecture, acceptance criteria, risks and release boundaries. Author these decisions directly. Do not delegate judgment to an unreviewed worker summary.
3. Default to one actual Terra worker per cohesive step. Reuse it for bounded corrections and related routine work. Do not create an agent per command, test or tiny edit. Parallelize only disjoint work that earns the coordination cost.
4. Give a compact self-contained handoff: approved goal, relevant paths/decisions, owned files, commands/checks, existing authorization, exclusions and return format. Include required project rules, not the entire chat or unrelated historical logs. Use actual model selection and the current no-history fork requirement.
5. If Terra returns without attempting the assigned work, distinguish a verified runtime/tool blocker from premature completion using observable status, tool results and available non-content runtime metadata. Reuse the existing worker with a concrete bounded next action and avoid rereading unchanged rules; confirm actual edits/checks before declaring recovery.

## Delegate execution to Terra
- Implementation/TDD, scoped bug fixes, types, formatting and approved labels/spacing using existing components/tokens.
- Running focused tests, lint, type checks, builds, and the required final suite; investigating failures within scope.
- Running agreed synthetic/read-only browser scenarios, accessibility checks, screenshots and console/network evidence collection. Sol reviews the visuals and user flow.
- Read-only GitHub/Vercel status, exact SHA/deployment checks and relevant log triage under existing access. Sol controls authorized publication and decisions about blockers.
- Mechanical README/link/mirror/evidence updates from verified facts, plus commit/PR text drafts. Hand off exact file ownership; Sol retains governance decisions, accepted records and completion ticks.

Use [Terra routine work](../../prompts/codex/terra-routine-work.md). An assignment to run a scenario is not permission to submit a real expense, change secrets or perform a release.

## Keep verification focused
- Terra runs focused tests through meaningful RED → minimum implementation → GREEN → refactor for behavior, then affected checks. Additional regression cases must keep their actual chronology.
- Use one required final full-suite gate at acceptance, locally or in checked CI as the approved feature specifies. Do not rerun the same passing suite once as Terra, again as Sol and again as a reviewer without a concrete reason.
- New changes, failures, stale/missing evidence or a specific risk justify targeted independent checks and any necessary final rerun. A different checked source revision invalidates affected evidence; reuse unchanged evidence explicitly.
- Handle environment failures honestly: isolate the failing check and use an authorized supported runner when appropriate. Do not weaken assertions, skip required checks or invent a pass to reduce usage. Documentation-only work uses content/link/structure checks, not application suites.

## Review at a checkpoint
For ordinary UI/mechanical/documentation changes, Sol performs one acceptance review of the actual diff, relevant tests and evidence. Use an additional bounded read-only Sol review for authentication, formula rules, spreadsheet-write policy and Production releases; focus it on the risk rather than replaying all work.

Require a compact handback: changed files; test identities and actual RED/GREEN/refactor/check commands/results; relevant failure excerpts or artifact paths; AC mapping; unrun checks; blockers and residual risks. Raw logs/screenshots are evidence to inspect where needed, not a substitute for audit. Distinguish worker execution, independent verification, remote checks and unperformed owner review.

## Accept and control delivery
Only Sol accepts work, writes/approves accepted evidence, ticks steps and communicates decisions to the user. A Terra draft stays a draft until checked. Stop dependent work on new scope/architecture or missing authorization; reuse approvals that already cover the action. Keep one writer per file and serialize integration/Git operations. Sol performs only explicitly authorized publishing/merge/Production actions. Preserve human review before archive.
