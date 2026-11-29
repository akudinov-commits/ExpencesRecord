# 03 — App navigation — Screen integration

## Goal
Integrate Home, Settings and menu Sign out across the signed-in flows while preserving drafts and save safety.

## Track
Frontend orchestration; Terra coding/tests, Sol supervision/review. Depends on steps 01–02.

## What Exists
- Approved shared controls from step 02.
- App-owned auth/logout, ExpenseScreen/Add state, Edit dirty/recovery state and device appearance setting.

## What to Build
- One consistent toolbar per signed-in screen, removing the competing gear/permanent Sign out placement.
- Approved Home navigation and Settings naming/appearance integration.
- Existing logout action connected through the menu with loading/failure feedback.
- Minimal safe-navigation integration with Add/Edit review, draft, busy and partial/unknown outcomes.

## Acceptance Criteria
- [x] Observed focused RED precedes each changed navigation/draft/logout behavior; actual GREEN/refactor/reruns and AC mapping return to Sol.
- [x] Home/options remain visible on entry, Settings, Add/Edit review and result/recovery screens; task Back remains available where required.
- [x] Navigating Settings preserves applicable in-memory draft and return context; Home obeys the approved dirty-discard rules.
- [x] Navigation cannot interrupt saving/locked requests, trigger duplicate writes or silently remove unknown/partial recovery.
- [x] Existing logout success/expired/failure handling and appearance persistence continue working; no financial persistence, SDK/backend or dependency changes.
- [x] Affected existing Add/Edit/auth/accessibility regressions pass and Sol independently verifies actual integration/evidence before acceptance.

## References
- [Step 02](02-app-navigation-reusable-controls.md)
- [Feature architecture](feature-architecture.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Execution](../../prompts/execution.md)
