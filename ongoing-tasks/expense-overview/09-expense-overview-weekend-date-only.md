# 09 — Month view — Weekend date-only tint

## Goal
Limit warm Saturday/Sunday styling to the frozen date cells, as requested after viewing Preview.

## Track
Visual-only frontend / checked Preview refresh.

## What Exists
- Step 08 applied warm tint to the whole weekend row, with a warmer date label and green Today precedence.

## What to Build
- Restrict the existing weekend background selector to the date-header cell only. Keep its warm text and opaque tint, weekday/amount cells on their normal surface, and existing Today styling above weekend styling.
- Verify light/dark actual mobile grid rendering and checked Preview refresh. Existing calendar-date classification, frozen positions, calculation and interaction behavior remain as implemented.

## Acceptance Criteria
- [ ] Only the frozen date cells for Saturday and Sunday have the subtle weekend tint; their non-Today amount cells match weekday backgrounds.
- [ ] Today keeps its distinct green highlight and existing header/footer/scroll/double-tap styles remain usable.
- [ ] Existing focused grid suite passes and actual visual verification confirms date-only styling in both themes; checked Preview refresh succeeds for the exact updated revision.

## References
- [Weekend styling](08-expense-overview-weekend-style.md)
- [Execution](../../prompts/execution.md)
