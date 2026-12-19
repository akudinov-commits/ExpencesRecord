# 07 — Expense overview — Month view and visible frozen totals

## Goal
Apply the owner's iPhone Preview feedback: label the screen Month view, distinguish its icon from Statistics and ensure the frozen totals footer fits within the visible phone viewport.

## Track
Frontend / checked Preview refresh.

## What Exists
- The checked 2.3.0 Preview with Expense overview grid, sticky table header/date column/footer, category choices and deliberate Add handoff.
- Existing signed-in app shell and shared navigation menu.
- On the owner's iPhone screenshot the grid scrolls, but the footer is below the browser's visible bottom while the heading and controls remain on-screen. Local Gallery previously scrolled its outer page to see the footer, so that visual check did not prove the full-screen layout.

## What to Build
- Use Month view as the user-visible menu and screen title, accessible grid label and release summary. Use a small teal outline calendar icon in the existing menu, clearly distinct from Statistics' bars. Keep internal feature/API names.
- Size the visible Month view's app shell and grid to the available dynamic viewport after the navigation/date/category controls, with safe area and scrollable grid body. The frozen date column, header row, totals footer and both corners remain visible within the scrolling grid, without relying on scrolling the outer page. Keep other screens' layout unchanged by scoping the styling. Retain appropriate overflow in exceptionally short viewports.
- Extend the existing development-only synthetic gallery to verify the full signed-in app shell at phone sizes with actual Month view controls (no real session or workbook). Cover 320px and typical iPhone Safari visible height, both themes, vertical/horizontal scroll and visible footer before and after scrolling. Do not infer visibility solely from position: sticky.
- Follow focused RED/GREEN for changed labels/navigation and viewport behavior, type/lint and exact checked Preview refresh. Keep version 2.3.0 for the same unreleased feature.

## Acceptance Criteria
- [ ] Menu and screen say Month view, with a clearly distinct small calendar outline icon and existing Statistics icon/behavior preserved.
- [ ] At mobile portrait widths the grid fits the remaining visible viewport; footer, header and date column are visibly pinned while scrolling inside it. No outer-page scroll is necessary to reach totals in the ordinary Month view.
- [ ] Both themes, long labels, no favorites, category dropdown, existing Add gesture/safety and other screens pass relevant regressions. Synthetic full-screen verification measures actual footer position relative to visible viewport.
- [ ] Checked Preview refresh verifies the exact updated feature SHA and stable alias, with existing auth/health/anonymous overview denial. Owner iPhone review remains pending; main/Production require separate approval.

## References
- [Initial checked Preview and release step](06-expense-overview-quality-and-delivery.md)
- [Grid step](04-expense-overview-frozen-grid.md)
- [Execution](../../prompts/execution.md)
- [Design system](../../docs/design-system.md)
