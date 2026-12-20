# 07 — Month view follow-up — Compact popup controls and checkbox Apply

## Goal
Refine the owner-reviewed popup controls and make the reusable checkbox dropdown easy to close after choosing categories.

## Track
Frontend and reusable design system.

## What Exists
Native cell-details dialog with primary Add and automatically focused Close, reusable CheckboxDropdown with immediate controlled selection and trigger/outside/Escape/blur dismissal, scrollable options list.

## What to Build
- Change the dialog Add to a compact quiet text action with +, keep the effective touch target at least 44px and normal-weight text. Close stays a small × with an accessible touch target. Initial modal focus lands on a static header/title, so the Close button has no large automatic border; genuine keyboard focus remains visible and origin focus restoration stays intact.
- Add a small Apply button in the bottom of the reusable CheckboxDropdown panel, in a non-scrolling footer next to the independently scrollable options. Apply dismisses the panel and restores trigger focus without rerunning onChange. Individual checkbox selection stays immediately applied and trigger toggle, blur/outside pointer, Escape and disabled behavior continue to work. No new draft selection state or Save workflow.
- Update design system documentation and synthetic mobile visual check; refresh the already approved checked Preview. Keep version 2.4.0.

## Acceptance Criteria
- [ ] Focus behavior RED/GREEN, visible keyboard focus and repeat Close/reopen remain correct. Compact + Add and × fit both themes, 44 px targets and no automatic Close outline.
- [ ] CheckboxDropdown tests RED/GREEN for Apply visibility when open, immediate selection retained, Apply closes and restores trigger focus without emitting an extra change. Trigger/outside/Escape/blur and disabled regression tests pass.
- [ ] Long-list Apply footer stays visible while options scroll at narrow phone viewport, both themes. Grid and popup remain usable and stable. Checked Preview refresh succeeds; owner phone review pending.

## References
- [Architecture](feature-architecture.md)
- [Design system](../../docs/design-system.md)
- [Step 06](06-month-view-follow-up-cell-details.md)
