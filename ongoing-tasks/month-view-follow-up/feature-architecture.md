# Month view follow-up — Architecture

## 1. Pipeline / integration

```mermaid
flowchart LR
  G[Month view grid] -->|Stationary double-tap| A[Stable cell actions]
  A -->|Explicit plus| E[Existing Add handoff]
  A -->|Cancel| G
  U[Protected overview client] --> R[Existing overview controller]
  R --> Q[Overview use case]
  Q --> S[Existing bounded sheet reader]
  Q -->|Bounded comment read through existing reader| S[Existing bounded sheet reader]
  S --> C[Existing Google comment adapter]
  S --> B[Configured month sheet]
  C --> B
  Q --> U
  U --> G
  G -->|Comment triangle| V[Read-only comment viewer]
```

## 2. Components and responsibilities
- Grid owns gesture and selection only. Entire eligible cell is a touch target, stable across action reveal and dismissal. Keep same-cell stationary double activation, reject scroll/swipe/cancel/multi-touch, allow keyboard activation and explicit Add and Cancel. Keep visible action targets at least 44 px and avoid covering frozen axes or changing table geometry. A reveal gesture cannot itself activate Add. Cancel, scrolling, another cell, Escape, selection/data change clear actions; restore keyboard focus appropriately. Use shared foreground tokens for weekend date text, normal surface for weekends and existing Today styling.
- Comment read: extend the existing SheetReader capability with a bounded optional monthly comment read, delegating to the existing Google comment adapter with a rectangle. Keep the current overview dependency injection, authorization and provider boundary; preserve single-cell Edit reads. Application maps validated native comment anchors to mapped daily category cells, including comment-only empty cells, and projects human-visible comment text without raw provider IDs, anchors, formulas or author details. Reuse existing authorization and verified owner read credentials; no new external service or permission.
- Response extends the existing protected monthly DTO with optional commentsStatus (available/unavailable) and optional per-cell comments (an array of nonempty plain-text post strings, omitted for cells with no visible comments). Preserve legacy absent status as unknown in the client, with existing baseline fixtures accepted. In the application use only OPEN threads and nondeleted nonblank head/reply posts, match validated anchor intersections with mapped daily-category cells, including empty or unavailable amount cells. Use a rectangle of mapped date rows and mapped category columns (max 20,000 cells), one bounded read with sheet ID and owner read credential. No per-cell fanout. Cap projected comment data to 256 KiB of JSON UTF-8 including repeated anchor projection, each string at most 8192 characters, at most 512 posts per cell. On absent sheet ID, adapter failure, invalid or oversized data, return commentsStatus unavailable without comments, preserving all amounts/totals. Require valid comment state and exact row/category shape in client, forbid comments on unmapped cells or unavailable comment state; existing 1 MiB response limit stays. Controller explicitly selects text and status only. No new endpoints, boundaries, permissions, storage, service or composition changes.
- Frontend: tiny corner triangle only where comment text is present. Independent accessible touch action opens a read-only closable panel, with selected date/category and text, independent of Add. Render escaped React text, preserve whitespace and wrap long text. Support touch scroll, close and Escape; clear on data/filter/date change. Maintain fixed grid geometry and frozen axes. No storage of comments on the device.

## 3. Data flow
Existing monthly numeric query remains authoritative. Additional bounded comment metadata is read in the same month request using the existing read-only grant. Application projects relevant text and the controller serializes it; typed client validates it and grid displays it. Comment failure must not erase valid financial amounts. Add continues through existing draft/preview/recheck/save path. No comment write from Month view.

## 4. Data stores
Existing annual Google Sheets workbooks and phone-local preferences only. Comment and gesture state is ephemeral.

## 5. Extension points
Preserve current reusable grid, picker, Notice and IconButton components and existing edit/comment adapter. No new packages. Minor release 2.4.0; publication date supplied at checked Production release.

## 6. Verification
Observed behavioral RED/GREEN/refactor for each change. Synthetic narrow touch-capable full-shell checks in light/dark, stable table dimensions on reveal/dismiss, scroll safety, first/middle/last category activation, cancel, comment viewer, Today and frozen totals. No financial test writes. Actual phone review in stable Preview after explicit publication approval.

## 7. Preview correction — commented cell gesture
The amount button and independent comment-marker button share the eligible cell key and stationary double-tap state. Defer a single pointer marker activation until the pair window expires, cancel it on a second valid tap, motion, cancellation, scrolling, selection/data changes and unmount. Double-tap on either target or across both reveals stable Add/Cancel only. Keyboard/assistive marker activation remains immediate; ineligible cells retain read-only comment activation. No new component boundary or storage.

## 8. Owner-approved unified cell details popup
This replaces the competing marker-tap and inline Add/Cancel interaction described in sections 2 and 7. A passive corner triangle indicates existing comments. One full-cell button completes a stationary double-tap/double-click or keyboard activation, opening native modal details with date/category, formatted amount and currency, optional read-only comment texts, explicit Close and Add only when the existing mapped nonfuture cell eligibility permits. The popup is independent of scroll/table geometry; its opening consumes the gesture click before mounting, close clears the gesture pair, focus restores without scrolling. No marker timer, independent marker target or inline controls. Modal content scrolls independently. Future/unavailable mapped cells allow read-only inspection. No backend/credential/schema/write changes.

## 9. Owner-approved compact controls and dropdown Apply
The native details popup uses a quiet compact + Add action and a small × Close. Initial focus is on the static header (no automatic outline on Close); actual keyboard-focused controls retain visible focus. The reusable CheckboxDropdown has a flex panel with independently scrolling options and a persistent Apply footer. Checkbox updates remain controlled and immediate; Apply is an additional dismissal action, restores focus and performs no additional change callback. Existing toggle, blur, outside, Escape and disabled behavior remains. No new data or backend concerns.
