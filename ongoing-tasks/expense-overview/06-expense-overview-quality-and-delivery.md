# 06 — Expense overview — Quality checks and delivery

## Goal
Prepare app version 2.3.0, verify complete behavior and deliver through the existing checked Preview and approved Production workflow.

## Track
Quality and delivery.

## What Exists
- Existing Foundation pipeline, stable Preview alias guard, separate test workbook and household Production access.
- Existing About version/summary and publication-date build input.

## What to Build
- Set app version to 2.3.0 with a two-sentence release summary in the existing record and test About. Keep actual publication date supplied at Production release.
- Run `npm run check` once on final feature source; audit scope, read-only boundaries, query validation, layers, security, mobile accessibility and recorded RED/GREEN evidence.
- Verify the actual overview on a synthetic narrow mobile viewport and user iPhone Preview: sticky header, date column and monthly totals footer, both scroll directions, Today, favorite/empty behavior, category icons and deliberate two-action Add handoff. Use synthetic data and approved read-only test workbook access; no financial test writes without explicit approval.
- After explicit Preview publication approval, transfer existing exact stable alias permission with TDD, push and verify checked Preview. After owner review and explicit Production approval, merge to main, verify exact main checks, stage/verify/promote Production and remove the merged feature branch under trunk-based rules.

## Acceptance Criteria
- [ ] All prior acceptance criteria and mandatory observed RED/GREEN/refactor evidence met; typecheck, lint, tests, import boundaries and builds pass.
- [ ] About shows version 2.3.0 and two-sentence summary; publication date is pending until Production build.
- [ ] Synthetic mobile visual check verifies frozen axes and totals footer, icons, reusable checkbox dropdown, today highlight, legible cells and safe + reveal in both themes.
- [ ] Exact GitHub checked Preview with existing protected route/health checks verified after explicit publication approval; user reviews actual iPhone behavior.
- [ ] On explicit Production approval, exact main merge/checks and staged/live version, date, assets and default-denial checks verified; prior deploy retained, stable Preview retained and merged branch cleaned safely.

## References
- [Step 05](05-expense-overview-add-handoff.md)
- [Execution](../../prompts/execution.md)
- [Production release policy](../../docs/production-and-iphone.md#app-release-information)
- [Branch lifecycle](../../docs/methodology/task-workflow.md#branch-lifecycle)
