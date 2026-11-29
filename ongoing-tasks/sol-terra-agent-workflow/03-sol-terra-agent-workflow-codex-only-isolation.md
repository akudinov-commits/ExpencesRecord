# 03 — Sol and Terra agent workflow — Codex-only isolation

## Goal
Apply the user's clarified scope: the Sol/Terra role split is for Codex only. Claude and other assistants retain their own model and delegation instructions alongside the common project rules.

## Track
Documentation and methodology; no application behavior. Follows the earlier instruction update and supersedes its cross-assistant role scope.

## What Exists
- The first two steps added role-specific rules to shared Claude/Copilot instructions and workflow prompts.
- The user explicitly requested limiting these role rules to Codex.
- Common feature, TDD, architecture, security and authorization rules already exist independently of model choice.

## What to Build
- Make `AGENTS.md` and an explicitly Codex-only coordination guide own the Sol/Terra contract.
- Place role-specific prompts under `prompts/codex/` and link them from a clearly scoped index.
- Remove model-specific role mandates from Claude/Copilot and shared methodology/prompts; retain model-neutral audit/continuation corrections.
- Update current feature records and verify links, scope, canonical/mirror preservation and whitespace.

## Acceptance Criteria
- [x] Claude and Copilot instructions match their pre-feature versions byte-for-byte, without Sol/Terra role mandates.
- [x] Sol/Terra requirements are explicitly Codex-only in AGENTS, the coordination guide and dedicated prompts.
- [x] Shared prompts stay usable by other assistants; generic TDD, architecture, authorization and audit/continuation requirements remain.
- [x] Actual link/structure/mirror/scope/whitespace checks pass, with documentation-only evidence in Notes.

## References
- [Feature architecture](feature-architecture.md)
- [Codex entry point](../../AGENTS.md)
- [Shared execution protocol](../../prompts/execution.md)
