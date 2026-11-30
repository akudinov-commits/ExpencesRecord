# 07 — Expense Statistics — Release and close the feature

## Goal

Release the approved Statistics feature and confirm that Production shows the existing 2026 totals.

## Track

Production delivery and feature closure.

## What Exists

- Main checks, Production Vercel delivery, the real configured 2026 workbook and the archive workflow.

## What to Build

- After explicit merge and Production approval, merge the checked feature, push main and verify the corresponding checks and Production deployment.
- Verify representative month and Year total results in both views against the real 2026 workbook using reads. Verify the deployed menu and protected Statistics access.
- Record delivery and review evidence, archive the completed feature records, and delete the feature branch after the required checks under the branch lifecycle.

## Acceptance Criteria

- [ ] Main and Production refer to the verified release revision and the signed-in Statistics screen is available.
- [ ] Read-only 2026 checks confirm the selected totals and chart amounts match their workbook sources.
- [ ] All seven steps and owner review are recorded before archive and normal branch cleanup.

## References

- [Feature architecture](feature-architecture.md)
- [Branch lifecycle](../../../docs/methodology/task-workflow.md#branch-lifecycle)
- Depends on [step 06](06-expense-statistics-publish-preview.md)
