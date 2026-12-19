# 03 — Category entry preferences — Checked Preview publication

## Goal
Publish the locally verified 2.2.0 feature to the existing stable Preview so the owner can test category defaults on an iPhone.

## Track
Delivery.

## What Exists
- Completed steps 01 and 02, local full check with 1,114 tests.
- `scripts/assign-auth-preview.ts`, `tests/delivery/auth-preview-alias.test.ts` and the checked Foundation workflow.
- Existing Preview alias, Personal OAuth and synthetic test workbook configuration.

## What to Build
- Transfer permission to assign the exact stable Preview alias to `feature/category-entry-preferences`, with a focused failing test before the change.
- Commit the feature and push this branch to GitHub. Verify the exact source SHA passes the Foundation checks and checked Preview deployment.
- Verify the live stable alias targets the checked deployment, the new version/settings assets are served, health and default authentication protection work, and the Production alias retains its original target.
- Provide the Preview link and await owner review.

## Acceptance Criteria
- [ ] The current feature can move only the approved Preview alias; prior, main, and other branches cannot. Actual RED and GREEN evidence captured.
- [ ] GitHub checks and Preview deployment succeed for the exact pushed SHA.
- [ ] Stable Preview serves 2.2.0 with category preference assets and existing anonymous auth denial and health behavior.
- [ ] Production deployment remains the previous target. No credential changes or spreadsheet writes.

## References
- [Execution](../../prompts/execution.md)
- [Previous local check](02-category-entry-preferences-release-record-and-checks.md)
