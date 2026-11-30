# 02 — Expense save feedback and Edit deduction follow-up — Lighten the Options menu

## Goal

Make the signed-in menu easier to scan and give Sign out less visual prominence.

## Track

Frontend design and navigation. Follows step 01.

## What Exists

- The shared AppNavigation component displays Settings and Sign out in the signed-in Options panel.
- The existing quiet button and theme tokens provide focus, color and touch sizing.

## What to Build

- Use regular-weight text for Settings and Sign out. Add a small decorative gear beside Settings and a small decorative right arrow beside Sign out.
- Keep Sign out below its divider and use a quieter theme token. Preserve menu labels, navigation, focus return and keyboard closing.

## Acceptance Criteria

- [ ] The menu uses readable regular-weight text and distinct icons in both themes at phone widths.
- [ ] Both accessible action names stay clear and glyphs are hidden from assistive technology.
- [ ] Existing navigation behavior and 44 px minimum action targets pass checks. Any changed interaction demonstrates observed RED and GREEN.

## References

- [App navigation](../app-navigation-checklist.md)
- [Design system](../../docs/design-system.md)
- [React recipe](../../docs/methodology/react-ui.md)
