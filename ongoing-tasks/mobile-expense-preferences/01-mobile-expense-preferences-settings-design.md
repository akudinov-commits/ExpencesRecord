# 01 — Mobile expense preferences — Agree the mobile Settings design

## Goal
Agree how to manage favorite categories and currencies and choose an expense currency default from the existing Settings screen.

## Track
Product design and frontend scope.

## What Exists
- Settings already exposes Appearance through the signed-in navigation menu.
- The Add form uses the selected date’s category and currency lists. Shared controls and design tokens are already available.

## What to Build
- Prepare the Settings layout with Favorite categories, Favorite currencies, Expense currency and Reset expense preferences.
- Show how favorites can be pinned, reordered and removed using touch and keyboard controls. Keep the full picker list available.
- Settle mobile eligibility for the iPhone Home Screen app and phone browsers, including how desktop behaves. Reuse the existing appearance and navigation patterns.

## Acceptance Criteria
- [ ] The Settings layout and mobile eligibility match the owner's agreed scope.
- [ ] The proposed controls are labeled and usable at phone widths in both themes.
- [ ] Settings retains Appearance and respects existing navigation and active draft behavior.

## References
- [Local preferences ADR](../../adr/005-mobile-local-preferences.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [App navigation](../app-navigation-checklist.md)
