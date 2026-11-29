# 02 — Mobile expense preferences — Define currency defaults and draft rules

## Goal
Define when a preference may seed an expense currency and when the entry must retain the user’s choice.

## Track
Frontend behavior design. Depends on step 01.

## What Exists
- The current Add draft retains its category and currency when valid for the date. Confirmed saves clear amounts and comments.
- The backend converts according to the input currency and the category’s storage currency.

## What to Build
- Specify Remember last used, Always start with a chosen currency, and Ask each time. Confirm the initial mode in this step.
- Define new entry, confirmed save, Back, date change and Settings return behavior. Base last-used currency on an expense confirmed saved.
- Define fallback for missing or unavailable configured currencies and how to preserve valid manual choices. Keep saved favorites that are temporarily unavailable.

## Acceptance Criteria
- [ ] The feature architecture states the expected initial selection, next-entry selection and effect of each mode.
- [ ] No default silently replaces a manual choice in an active draft or a review.
- [ ] Invalid or unavailable currency choices fall back to the available list without guessing a replacement.

## References
- [Settings design](01-mobile-expense-preferences-settings-design.md)
- [Local preferences ADR](../../adr/005-mobile-local-preferences.md)
- [Expense registration](../../adr/007-expense-preview-and-write-limits.md)
