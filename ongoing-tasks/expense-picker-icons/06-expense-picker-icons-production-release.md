# 06 — Expense picker icons — Production release

## Goal

Publish the approved 2.1.0 picker and artwork changes to Production.

## Track

Production release.

## What Exists

The stable Preview serves the checked final artwork. Production currently serves 2.0.0. The 2.1.0 About record already exists in the reviewed build.

## What to Build

Merge the feature to main and verify remote checks. Build the exact checked main tree in Vercel's Production environment and verify the candidate before promoting. Confirm live routing, About metadata and access boundaries. Retain the previous Production deployment for rollback and clean up the merged feature branch after checks.

## Acceptance Criteria

- The exact main commit passes GitHub checks and matches the reviewed Preview application source.
- The Production candidate carries the 2.1.0 version, tested artwork and actual publication-date input.
- The live alias points to the verified deployment and the health and anonymous boundary checks pass.
- The existing Preview alias remains available. Record release evidence and branch cleanup.

## References

- [Production and iPhone setup](../../docs/production-and-iphone.md)
- [Branch lifecycle](../../docs/methodology/task-workflow.md#branch-lifecycle)
