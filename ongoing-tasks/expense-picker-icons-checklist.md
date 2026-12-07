# Expense picker icons

## Goal

Help both household members recognize categories and currencies at a glance wherever they select them.

## Scope

- Use shared category and currency pickers on Add, Edit, deduction fields, Settings and Statistics where those choices are available.
- Show a small date-picker-style outline for each of the 25 approved expense categories and flags for configured currencies. Include neutral icons for future unmapped choices.
- Keep existing choices, persistence, validation and keyboard/touch behavior usable.
- App version 2.1.0. Include the two-sentence About summary and check it in the existing verification step.

## Architecture

See [feature architecture](expense-picker-icons/feature-architecture.md).

## Steps

- [x] [01 — Implement and verify shared pickers](expense-picker-icons/01-expense-picker-icons-shared-pickers.md)
- [ ] [02 — Publish checked Preview](expense-picker-icons/02-expense-picker-icons-preview.md)

## Notes

- User approved all 25 designs including the revised airplane, mobile phone, cigarette pack, theater masks and school ticket stub.
- Step 01 assigned to Codex Terra worker expense_picker_icons_terra (gpt-6.1-terra) on feature/expense-picker-icons from 343a933. Terra owns the affected web source, web tests and design-system component entry. Sol owns this checklist, scope and acceptance.
- RED → GREEN: `node node_modules/vitest/vitest.mjs run apps/web/test/features/expenses/entry.test.tsx -t 'category picker displays' --maxWorkers=2` failed on missing decorative SVG, then passed after wiring the shared picker.
- RED → GREEN: focused tests in `apps/web/test/ui/pickers.test.tsx` failed for missing Home/End active option, a listbox persisting after focus left, and Space failing to open the list. The corresponding reruns passed. The final suite includes all nine picker tests.
- RED → GREEN: `node node_modules/vitest/vitest.mjs run apps/web/test/app/navigation.test.tsx -t 'About renders an injected production publication date' --maxWorkers=2` failed on missing Version 2.1.0, then passed with the new version, summary and existing date behavior.
- Refactor: replaced synthetic change events and option children with typed choices and `onValueChange`. Focused picker, entry, Statistics and Settings suites passed 55 tests after refactor.
- Final `npm run check` with Node 24 and `VITEST_MAX_WORKERS=1` passed types, lint, 1,106 tests across 78 files, import boundaries and both builds. The preceding two-worker run reached tests and hit an architecture setup timeout.
- Sol independently verified the synthetic gallery at a 320 px browser viewport in both themes. The initial CHF clipping was fixed. All five sample codes fit without horizontal overflow after the fix. The 49 px control, accessible selected values, touch-style selection, Space, arrow keys, End, Enter and Escape were checked. A fresh gallery tab reported zero console errors.
- Sol reviewed the actual diff, links and whitespace. Implementation is locally accepted. Physical iPhone review and hosted delivery remain separate.
- User authorized checked Preview publication on the current feature branch. Terra owns the alias guard and focused delivery tests for step 02. Sol owns the push and release verification.
- Step 02 RED: the focused auth-preview-alias suite failed on the requested new branch and previous branch denial before the guard change. GREEN: the auth-preview-alias and pipeline suites passed all 36 tests. Sol reviewed the exact branch transfer and confirmed the approved alias and URL guards.
