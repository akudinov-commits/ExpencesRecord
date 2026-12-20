# 06 — Month view follow-up — Unified cell details popup

## Goal
Resolve the owner-reported immediate return to normal cell after Cancel/reopening on iPhone Preview, and simplify comment interaction using the owner-approved single popup design.

## Track
Frontend.

## What Exists
A separate 44 px comment marker tap target and inline Add/Cancel overlay use related but competing state, timer and pointer handlers. Existing overview DTO contains the selected cell's amount/status, configured currency and optional comment texts.

## What to Build
- Make the tiny corner triangle a passive, non-interactive indicator inside a single full-cell button. Include comment presence in the accessible name/description. No separate comment target or delayed tap timer.
- Stationary same-cell double-tap/double-click (existing 550 ms window and 12 px movement tolerance), or keyboard/assistive activation, opens one stable cell details popup. Show category, selected date, formatted amount/currency (or empty/unavailable), and existing read-only comments as plain selectable text. Use native accessible modal dialog with explicit × Close and a separate Add button for mapped nonfuture cells with recorded/empty amount; mapped future/error cells can open read-only details with Close. Unmapped and disabled cells stay inert; no new write behavior.
- Complete the validated double-tap click before opening the popup, so the same tap cannot activate Add/Close. Maintain single-cell gesture state, reject moves, scrolls, cancelled/multiple pointers, expired pairs and clicks without qualifying pointer sequence (keyboard/assistive click allowed). Popup is outside table flow, keeps grid dimensions/scroll stable and persists until explicit close/Escape or state invalidation. Trap focus with native modal behavior, restore focus with preventScroll, keep text scrollable and fit narrow light/dark screens. Closing clears all gesture state; repeating open → Close → open works. Use existing design components and Add handoff, no competing inline controls or popup-opening timeout.
- Preserve frozen axes, category icons, Today and weekend foreground. Update design system. Verify actual synthetic mobile-width browser repeated cycle, comments and Add handoff; refresh already approved stable Preview via exact checked source, same unreleased 2.4.0.

## Acceptance Criteria
- [ ] Meaningful test RED before implementation for one passive indicator and one modal containing amount/comment/Add/Close; no separate clickable marker or inline actions.
- [ ] Pointer/keyboard tests cover two complete taps, repeat after Close, no accidental Add or Close from revealing click, movement, expiry, cancellation, scroll, data/date/filter changes and unavailable/future mapped read-only details. Explicit Add passes exact date/category and uses existing navigation guards.
- [ ] Actual synthetic 390px and 320px layouts, popup stays open after entry, explicit close, repeated opening, no scroll/geometry jump and readable comment text. Focus restored and no console errors. No actual expense/comment write.
- [ ] Checked Preview refresh passes and owner can review physical iPhone.

## References
- [Architecture](feature-architecture.md)
- [Steps 01, 03 and 05](../month-view-follow-up-checklist.md)
- [Design system](../../docs/design-system.md)
