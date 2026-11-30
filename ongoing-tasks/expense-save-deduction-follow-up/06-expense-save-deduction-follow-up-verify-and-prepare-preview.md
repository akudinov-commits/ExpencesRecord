# 06 — Expense save feedback and Edit deduction follow-up — Verify on phone widths and review in Preview

## Goal

Check the complete follow-up and prepare a checked build for owner review on the stable Preview link.

## Track

Integrated verification and delivery. Depends on steps 01–05.

## What Exists

- The full repository check covers source, type, lint, tests, architecture and builds.
- The Foundation workflow delivers checked builds to Preview, and the stable URL is assigned through the existing branch guard.

## What to Build

- Run npm run check on the final code and review observed TDD evidence. Exercise the two menu items, dismissible messages, five-second confirmation, and missing-deduction recovery at iPhone widths in light and dark using synthetic data.
- Prepare the stable Preview publication for approval and verify the exact checked commit once it is published. Cover any Preview branch guard change with focused observed TDD.
- Record synthetic results separately from actual phone review. The Production workbook remains outside synthetic execution. Production delivery requires its own authorization.

## Acceptance Criteria

- [ ] Full checks pass and checklist Notes record verified focused RED and GREEN results for changes in behavior.
- [ ] Phone-width tests cover targets, keyboard and focus, long messages, dismissal and repeated errors, plus Edit review and stale-save safeguards.
- [ ] If authorized, the stable Preview serves the Ready build for the checked commit and the checklist distinguishes the owner's phone observations from automated checks.

## References

- [Design system](../../docs/design-system.md)
- [Foundation workflow](../../.github/workflows/foundation.yml)
- [Production guide](../../docs/production-and-iphone.md)
- [Execution protocol](../../prompts/execution.md)
