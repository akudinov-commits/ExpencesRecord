# 04 — Expense overview — Frozen grid and deliberate cell action

## Goal
Build the reusable scrollable grid and reveal the Add action only after deliberate cell selection.

## Track
Frontend and design system.

## What Exists
- Approved screen and interaction contract from step 01, monthly observations and category selection from steps 02 and 03.
- Existing design tokens, category icon artwork, amount formatting, date control, notice/status and icon button primitives.

## What to Build
- Render a semantic accessible table/grid with chronological date rows, weekdays, current-month default, selected-day navigation and highlighted Today row automatically scrolled into view.
- Freeze date column, category header row, bottom monthly totals row and both left corners in a two-axis scroll region. The footer displays the configured spreadsheet monthly totals for the visible categories, including correct currency or unavailable status. Footer cells have no Add action. Header includes existing category artwork and readable label; reuse a shared artwork component. Preserve values with two decimals and explicit currency where needed, distinct blanks/unavailable values and readable long labels.
- Add deliberate cell interaction with hidden +: same stationary cell double-tap/double-click reveals a small icon in a safe touch target. Explicit selection of + invokes a callback carrying date/category ID. Provide equivalent keyboard/assistive control.
- Clear revealed action on scrolling, tap/select another cell, pointer cancellation or filter/period transition. Ordinary single taps, swipes and scroll gestures cannot open Add. Future or unsupported cells cannot reveal an Add action. Reuse current themes and component styling.

## Acceptance Criteria
- [ ] Frozen date column, header row, totals footer and both corners remain visible through vertical, horizontal and combined scroll; entire page has no unintended horizontal overflow.
- [ ] Header artwork reuses existing category icons with fallback; dates, amounts and monthly totals stay readable at small iPhone widths in both themes, including long labels and large amounts.
- [ ] Today row is highlighted and brought into view on current-month loading; past date navigation and empty states behave correctly.
- [ ] No + is present initially; only deliberate double activation reveals one action; scrolling/pointer movement/other cell or filter change dismisses it, and explicit + alone emits the target.
- [ ] Accessible keyboard/assistive activation works, with visible focus and safe target size. Regression tests cover accidental activation and existing icon behavior.
- [ ] Document reusable grid and generic checkbox dropdown in design system, with focused TDD and actual synthetic narrow-width visual evidence.

## References
- [Step 03](03-expense-overview-category-selection.md)
- [Design system](../../docs/design-system.md)
- [React UI recipe](../../docs/methodology/react-ui.md)
- [Execution](../../prompts/execution.md)
