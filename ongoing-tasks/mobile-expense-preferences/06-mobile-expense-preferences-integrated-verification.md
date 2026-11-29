# 06 — Mobile expense preferences — Verify the mobile experience

## Goal
Verify the complete preferences flow, existing expense safeguards and the updated README.

## Track
Cross-feature verification. Depends on steps 03–05.

## What Exists
- The repository has a pinned full check, Web interaction tests and established local synthetic browser verification.
- The separate test workbook and checked Preview path support device testing.

## What to Build
- Run the required full repository check once on the frozen integrated changes.
- Check phone-sized light and dark layouts, desktop scope, reload/return, preference reset, unavailable defaults, and draft/review behavior in the real client with synthetic responses.
- Check README links/diagram and scan versionable files and built assets for private values. Keep browser evidence separate from an actual iPhone test.

## Acceptance Criteria
- [ ] The full repository gate passes and earlier focused results record genuine TDD evidence.
- [ ] Synthetic browser checks pass for Settings, favorites and all three currency modes at phone widths.
- [ ] Existing Add, Edit, deductions and navigation checks pass. The README and privacy checks pass.

## References
- [Add integration](04-mobile-expense-preferences-apply-to-expense-entry.md)
- [README upgrade](05-mobile-expense-preferences-readme-upgrade.md)
- [Review prompt](../../prompts/audit-checklist.md)
