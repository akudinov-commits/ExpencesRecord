# 02 — Expense amount formatting — Publish checked Preview

## Goal

Publish grouped amount input to the stable test app for owner review.

## Track

Preview delivery

## What Exists

- The Foundation workflow deploys checked feature commits and verifies health before setting the stable Preview alias.
- The existing alias guard permits the previous feature branch.

## What to Build

- Update the exact branch allowlist with a failing-first regression test. Reject the retired sorter ref and preserve the existing alias, URL validation and health gate.
- Publish the feature branch through the existing workflow and verify the exact checked deployment on the stable Preview alias.

## Acceptance Criteria

- [ ] Focused guard tests show the amount formatting branch is authorized and the retired ref cannot move the alias.
- [ ] GitHub checks and Preview delivery pass for the pushed commit. The stable alias serves this deployment, its health response and the changed frontend assets.

## References

- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../../prompts/execution.md)
- [Foundation workflow](../../../.github/workflows/foundation.yml)
