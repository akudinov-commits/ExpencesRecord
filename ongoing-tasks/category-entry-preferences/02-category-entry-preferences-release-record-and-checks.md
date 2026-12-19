# 02 — Category entry preferences — Release record and checks

## Goal
Prepare version 2.2.0 and verify the feature locally.

## Track
Frontend / quality.

## What Exists
- `apps/web/src/features/about/release.ts`, About navigation tests and root `npm run check`.

## What to Build
- Update the application release record to 2.2.0 with two sentences covering default category preferences. Keep the existing publication date mechanism.
- Run the required final full suite and inspect the Settings controls at mobile widths with the existing test harness if available.
- Review acceptance and record observed TDD and full check evidence in the checklist.

## Acceptance Criteria
- [ ] About displays version 2.2.0 and the new summary; local publication remains pending.
- [ ] `npm run check` passes.
- [ ] Existing mobile settings style is reused and checked for narrow-width accessibility.
- [ ] Sol reviews the actual diff, acceptance criteria and test evidence. Local feature is ready for owner review.

## References
- [Release information](../../docs/production-and-iphone.md#app-release-information)
- [Execution](../../prompts/execution.md)
- [Step 01](01-category-entry-preferences-settings-and-entry.md)
