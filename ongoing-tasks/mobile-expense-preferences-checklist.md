# Mobile expense preferences

## Goal
Make repeat expenses quicker on the iPhone by remembering favorite categories, favorite currencies and the preferred way to start the currency field. Make the root README useful to a person opening the repository for the first time.

## Scope
- **In scope:** existing Settings, favorites and ordering, three currency modes, device-local persistence and reset, Add integration, README and deployment diagram, TDD, and checked delivery.
- **Out of scope:** workbook setup UI, server or cross-device preferences, automatic category selection, changes to backend contracts or formula/FX rules, spreadsheet data/settings changes, and dependency changes.
- **Dependencies:** [mobile-local preferences](../adr/005-mobile-local-preferences.md), [daily expense entry](daily-expense-entry-ui-checklist.md), [app navigation](app-navigation-checklist.md), and [same-day deductions](same-day-category-deductions-checklist.md).

## Architecture
See [feature-architecture.md](mobile-expense-preferences/feature-architecture.md).

## Steps
- [ ] [01 — Agree the mobile Settings design](mobile-expense-preferences/01-mobile-expense-preferences-settings-design.md)
- [ ] [02 — Define currency defaults and draft rules](mobile-expense-preferences/02-mobile-expense-preferences-currency-rules.md)
- [ ] [03 — Build device-only preference settings](mobile-expense-preferences/03-mobile-expense-preferences-local-settings.md)
- [ ] [04 — Apply favorites and currency defaults to Add](mobile-expense-preferences/04-mobile-expense-preferences-apply-to-expense-entry.md)
- [ ] [05 — Upgrade the repository README](mobile-expense-preferences/05-mobile-expense-preferences-readme-upgrade.md)
- [ ] [06 — Verify the mobile experience](mobile-expense-preferences/06-mobile-expense-preferences-integrated-verification.md)
- [ ] [07 — Publish and review delivery](mobile-expense-preferences/07-mobile-expense-preferences-preview-and-delivery.md)

## Notes
- The owner requested favorites and the three Expense currency options, then added a human README introduction, stack, repo map and deployment diagram to this feature.
- Scaffold created on `feature/mobile-expense-preferences` from main `b025e3b`. This request covers the documentation scaffold. Screen, lifecycle and implementation steps remain pending.
- Scaffolding is a documentation-only change. Check naming, ordered links and scope. Step 05 owns the root README edit, and runtime behavior is subject to the [execution protocol](../prompts/execution.md).
- Scaffold verification checked nine feature documents, seven ordered unchecked steps and 37 local links. The shared instructions matched their Copilot mirror, Git reported a documentation-only diff, and the whitespace check passed.
