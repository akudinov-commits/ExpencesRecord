# Expense save feedback and Edit deduction follow-up

## Goal
Make the confirmed expense save message temporary and ensure an eligible existing expense can receive a forgotten deduction from Edit.

## Scope
- **In scope:** the two reported iPhone issues, synthetic reproduction, focused TDD, and phone-width verification.
- **Out of scope:** mobile preferences, spreadsheet structure or real financial test writes, automatic changes to custom formulas, and publication or release.
- **Dependencies:** [Daily expense entry](daily-expense-entry-ui-checklist.md), [Edit](expense-cell-edit-checklist.md), and [same-day deductions](same-day-category-deductions-checklist.md).

## Architecture
See [feature-architecture.md](expense-save-deduction-follow-up/feature-architecture.md).

## Steps
- [ ] [01 — Dismiss save confirmation and recover missing Edit deduction control](expense-save-deduction-follow-up/01-expense-save-deduction-follow-up-entry-and-edit-follow-up.md)

## Notes
- 2026-11-29, owner iPhone report: the Add screen kept showing "Expense saved." after a confirmed save. In a separate reported interaction, the owner opened Edit after adding Supermarket without the intended Alcohol deduction and could not find Deduct category.
- The attached screenshot shows Add, the persistent confirmation and a locked Duty Free deduction at capture time. It does not show the Edit screen or establish what formula classification applied when the selector was missing.
- This is a separate follow-up on the existing release. The owner asked to record the step. Reproduction, behavioral tests, implementation and publication remain pending.
