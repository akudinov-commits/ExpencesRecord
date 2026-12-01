# 01 — Implement and verify sorting

## Goal

Let the owner scan the By category list from the largest or smallest amount.

## Track

Frontend and verification.

## What Exists

- Statistics renders a labeled pie and a category amount list from the same response.

## What to Build

- Add a compact Sort by amount control directly above the category list, with Highest first selected initially and Lowest first available.
- Sort the list numerically without reordering the pie. Keep the existing category colors and keep the chosen direction while switching periods.
- Use focused failing-first interaction tests, then run the repository checks and verify a phone-width layout with synthetic values.

## Acceptance Criteria

- [ ] Lists start at the highest amount. The owner can switch to lowest first and switch back.
- [ ] Equal amounts retain worksheet order. Unavailable amounts stay last. Switching the period uses the selected direction.
- [ ] Row colors still match the pie. Sorting uses the amounts already available on screen.

## References

- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../../prompts/execution.md)
