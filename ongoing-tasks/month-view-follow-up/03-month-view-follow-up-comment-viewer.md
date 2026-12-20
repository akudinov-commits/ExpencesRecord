# 03 — Month view follow-up — Comment triangle and viewer

## Goal
Show a compact marker on cells with comments and allow read-only viewing.

## Track
Frontend.

## What Exists
Step 01 grid interaction, step 02 extended typed DTO, existing reusable buttons and dismissible notices.

## What to Build
- Show a small triangle in the top-right of each cell with a comment. Give it an independent accessible target and open a closable read-only panel for that cell's text.
- Preserve pointer scroll, geometry, Add/Cancel separation, frozen axes and both themes. Show dismissible status when comments cannot be read.
- Update shared design system and synthetic gallery.

## Acceptance Criteria
- [ ] Tests prove markers only for commented cells, plain text display, close/Escape and no Add triggered by comment viewing.
- [ ] Tests cover comment-only cells, multiple comments, unavailable comments, refresh/filter dismissal and keyboard access.
- [ ] Narrow touch-capable viewport checks show marker, viewer and stable grid in both themes.

## References
- [Architecture](feature-architecture.md)
- [Step 02](02-month-view-follow-up-comments.md)
