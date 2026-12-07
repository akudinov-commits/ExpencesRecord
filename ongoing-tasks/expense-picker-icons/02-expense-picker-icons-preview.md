# 02 — Expense picker icons — Publish checked Preview

## Goal

Publish version 2.1.0 to the stable Preview for iPhone review.

## Track

Preview delivery and hosted verification.

## What Exists

The GitHub Foundation workflow checks feature commits and deploys to Vercel Preview. The stable alias assignment is restricted to the previously published feature branch.

## What to Build

- Transfer authorization to assign the existing stable Preview alias to this feature branch.
- Run focused RED and GREEN delivery tests for the new branch and previous branch denial.
- Push the feature, confirm successful GitHub checks and Preview, then verify the stable alias, hosted version, picker assets, health and anonymous access boundary.

## Acceptance Criteria

- This feature branch alone can move the existing stable Preview alias through the checked workflow.
- GitHub and Vercel checks correspond to the pushed commit.
- The stable Preview serves version 2.1.0 and the picker assets. The real iPhone check is recorded separately.

## References

- [Execution protocol](../../prompts/execution.md)
- [Foundation workflow](../../.github/workflows/foundation.yml)
