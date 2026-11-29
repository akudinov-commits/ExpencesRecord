# Sol and Terra agent workflow — Architecture Overview

## 1. Pipeline / Integration
Codex-only user request and existing authorization → Sol interview/plan → approved feature and bounded handoff → Terra code/tests/routine checks/screenshots/monitoring/drafts → Sol observe/review/accept → authorized delivery or next step. Sol authors plans/governance and makes brief inspections/targeted independent checks; routine execution defaults to Terra.

The Codex role contract belongs in `AGENTS.md` and `docs/methodology/codex-agent-coordination.md`, with Sol's operating checklist in `docs/methodology/codex-sol-guidance.md` and dedicated prompts under `prompts/codex/`. Shared `CLAUDE.md` and its byte-identical Copilot mirror retain their pre-feature contents; other assistants use their own role/model instructions. Shared prompts keep project rules and model-neutral audit/continuation checks. This changes Codex contributor workflow, not application architecture.

## 2. Component Diagram
```text
Existing user approvals and repository instructions
                       |
                  Sol coordinator
                 /       |       \
        plan/decisions Terra     extra Sol reviewer
                     execution   (read-only, by risk)
                         |           |
                      evidence + findings
                             |
                    Sol acceptance/control
```
New: explicitly Codex-only coordination guide and dedicated role-specific prompts. Existing: agent tools, canonical instruction files, methodology, feature records and application layers. No new runtime service, storage or dependency.

## 3. Data Flow
- **Inbound:** Sol reconstructs the branch, feature scope, approvals, actual checks and active assignments.
- **Processing:** Sol hands one Terra worker per cohesive step a compact scope with file ownership and TDD/check requirements. Terra returns actual evidence and blockers; Sol inspects changes and resolves findings before acceptance. Use focused checks while coding and one required final full-suite gate; repeat only for changes/failures/evidence gaps/risk. Ordinary UI/docs receive one Sol acceptance review; high-risk auth/formula/write/Production work receives additional bounded Sol review.
- **Serving:** Sol records accepted evidence/assignment status in existing checklist Notes and communicates outcomes. Observation uses tool status, messages, diffs and check output; hidden reasoning is not observable.

## 4. Data Stores Summary
| Store | Technology | Content | Purpose |
|---|---|---|---|
| Existing repository | Markdown/Git | Rules, prompts, feature Notes | Durable coordination and review record |
| Existing agent runtime | Tool messages/status | Assignment and progress | Temporary collaboration; not the sole acceptance record |

## 5. Extension Points
Use available Sol/Terra model-family selectors from the actual runtime catalog. New bounded assignments reuse the same handoff/report contract. Additional reviewers remain read-only unless explicitly assigned otherwise. No automatic model-switching mechanism is introduced by Markdown.

## 6. Security & Isolation
The Sol/Terra overlay is scoped to Codex; shared project instructions do not impose it on other assistants.
Delegation adds no authority to mutate cloud resources, sheets, secrets or releases. Sol retains authorization control; Terra stays within assigned local files. Shared working directories require one writer per file and serialized Git/index operations; agent names do not provide isolation. Handoffs and evidence exclude credentials and private financial fixtures. Existing application security and layer rules remain in force.
