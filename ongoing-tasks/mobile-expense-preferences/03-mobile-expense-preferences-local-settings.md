# 03 — Mobile expense preferences — Build device-only preference settings

## Goal
Let the owner manage expense preferences and restore them when returning to the same phone app.

## Track
Frontend implementation and TDD. Depends on steps 01–02.

## What Exists
- Appearance already uses a guarded browser localStorage adapter in apps/web/src/features/options.
- Settings already sits inside the signed-in expense flow.

## What to Build
- Implement a bounded, validated device-local preferences record and adapter distinct from Appearance.
- Add the approved Settings controls, including accessible reorder controls and reset limited to expense preferences.
- Handle missing, incompatible or corrupted data and unavailable storage while preserving normal expense entry.

## Acceptance Criteria
- [ ] Observed RED and GREEN cover restore, invalid data, blocked storage, favorites and reset, with affected checks after refactor.
- [ ] The app stores only preference IDs, currency codes and the chosen mode for this feature.
- [ ] Reset clears the expense preferences and leaves theme and session intact.
- [ ] Mobile-only behavior follows the agreed eligibility and works when storage cannot persist changes.

## References
- [Currency behavior](02-mobile-expense-preferences-currency-rules.md)
- [Local preferences ADR](../../adr/005-mobile-local-preferences.md)
- [Execution protocol](../../prompts/execution.md)
