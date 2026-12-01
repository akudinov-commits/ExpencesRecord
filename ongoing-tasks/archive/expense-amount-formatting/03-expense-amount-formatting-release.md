# 03 — Expense amount formatting — Release to Production

## Goal

Deliver the checked amount input to the live app and close the feature.

## Track

Production release and branch lifecycle

## What Exists

- The stable Preview serves the checked amount-formatting commit.
- Production uses the existing owner authentication, API and real workbook configuration.

## What to Build

- Use the owner’s Production approval to merge the checked change into main and verify its GitHub checks.
- Deploy a clean export of the checked main revision. Verify the stable Production URL, health, authorization and the frontend build.
- Archive the feature after delivery verification and remove only the merged feature branch.

## Acceptance Criteria

- [ ] Production serves the checked main application with grouped amount input and the existing protected expense entry.
- [ ] The completed feature is archived and merged feature-branch cleanup is verified.

## References

- [Branch lifecycle](../../../docs/methodology/task-workflow.md#branch-lifecycle)
- [Production release guide](../../../docs/production-and-iphone.md)
