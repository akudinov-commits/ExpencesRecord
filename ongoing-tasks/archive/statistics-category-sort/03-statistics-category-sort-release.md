# 03 — Release and close after approval

## Goal

Deliver the verified sorter to the production app and close the feature.

## Track

Production release and branch lifecycle.

## What Exists

- Production and Preview use separate existing workbook configurations.

## What to Build

- Upon Production approval, merge the verified change, push main, verify its checks and deploy through the existing Production workflow. Archive the feature records and remove the merged feature branch after delivery checks.

## Acceptance Criteria

- [ ] Production serves the checked sorting UI on the existing Statistics view and branch cleanup is verified.

## References

- [Branch lifecycle](../../../docs/methodology/task-workflow.md#branch-lifecycle)
