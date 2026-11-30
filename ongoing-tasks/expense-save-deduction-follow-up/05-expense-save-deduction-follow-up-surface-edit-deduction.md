# 05 — Expense save feedback and Edit deduction follow-up — Surface forgotten deductions in Edit

## Goal

Let the owner find a same-day deduction in eligible Edit forms using the same field order as Add.

## Track

Edit frontend and targeted integration. Depends on steps 01 and 03, after step 04.

## What Exists

- Structured Edit supports selecting, changing or clearing a same-day deduction through reviewed intent.
- Custom formula Edit preserves exact formula text. The application owns classification and validates the deduction dependency.

## What to Build

- For an eligible structured expense, show Deduct category below Amount and Add amount and before Comment, matching Add. Offer available same-date categories. Show the selected category's amount or a clear empty/unavailable state.
- Use the reproduction to resolve an actual display or context issue and explain the relevant restriction in custom or comment-recovery flows. Resolve any material change to formula classification through the existing architecture process.
- Preserve current review and Back, version rechecks, dependency checks, and writes limited to the edited expense cell.

## Acceptance Criteria

- [ ] A synthetic Supermarket expense saved without a link can select Duty Free (алкоголь) in Edit and review the same-day amount or empty state.
- [ ] Existing links can be changed or cleared through the same reviewed workflow. Custom text stays exact and helper copy explains the applicable restriction.
- [ ] Reviewed save updates only the primary formula and respects stale and unsafe-state safeguards.
- [ ] Focused tests record observed RED and GREEN and verify the actual affected Add to Edit path.

## References

- [Reproduction](01-expense-save-deduction-follow-up-entry-and-edit-follow-up.md)
- [Edit feature](../expense-cell-edit-checklist.md)
- [Same-day deductions ADR](../../adr/009-same-day-category-deductions.md)
- [Execution protocol](../../prompts/execution.md)
