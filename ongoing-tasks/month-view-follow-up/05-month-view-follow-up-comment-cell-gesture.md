# 05 — Month view follow-up — Double-tap on commented cells

## Goal
Resolve the physical iPhone Preview finding that double-tap does not reliably reveal the cell actions when a comment marker is present.

## Track
Frontend.

## What Exists
The amount button occupies the cell, but the separate 44 px corner marker intercepts touch events and immediately opens the viewer. The amount handler alone recognizes the 550 ms stationary double-tap sequence.

## What to Build
- Treat the entire eligible cell as one double-tap identity, including amount, marker and mixed sequences. A deliberate single marker tap opens the read-only comment viewer after the double-tap window; a double-tap takes priority and reveals +/× without opening the viewer. Keyboard/assistive marker activation remains immediate. Cells ineligible for Add retain comment viewing.
- Cancel pending marker activation and double-tap state on movement, pointer cancellation, scroll, another cell, date/filter/data change, Escape and unmount. Preserve stable cell geometry, normal scrolling, explicit Add and Cancel, separate marker target and keyboard access.
- Verify behavior RED/GREEN with real pointer+click sequence tests, including same-marker and mixed target order, single-marker panel, cancelled gestures and no unintended Add. Verify narrow synthetic browser, update design system and refresh already approved stable Preview after checks. Keep unreleased version 2.4.0.

## Acceptance Criteria
- [ ] Both pointer targets share the same eligible cell identity; same-marker and both mixed-order double-taps reveal actions only, and neither submits Add nor opens comments.
- [ ] A single marker tap opens comments, keyboard activation opens immediately, a future/unavailable cell retains read-only viewing, and gestures interrupted by scroll/movement/pointer cancel or state change do not open stale panel.
- [ ] Existing grid tests and focused checks pass; actual synthetic mobile-width browser double-click across marker and amount demonstrates stable layout; checked Preview refresh verified; physical phone review pending.

## References
- [Architecture](feature-architecture.md)
- [Step 03](03-month-view-follow-up-comment-viewer.md)
