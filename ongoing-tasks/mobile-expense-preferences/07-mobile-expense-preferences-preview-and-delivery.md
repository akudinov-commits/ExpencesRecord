# 07 — Mobile expense preferences — Publish and review delivery

## Goal
Let the owner verify Preferences on the phone in the existing test app before an approved Production release.

## Track
Delivery. Depends on step 06.

## What Exists
- The Foundation workflow checks feature commits before deploying Preview.
- The stable Preview alias uses the test workbook. The separate Production deployment uses the real workbook.

## What to Build
- Prepare a concrete Preview publication for approval. If the alias guard changes, cover the branch permission change with focused observed TDD.
- Verify the exact checked Preview commit, published app and protected read-only behavior. Provide phone scenarios for reopening, favorites and the three modes.
- Record the owner’s phone findings. Merge and deploy to Production only under explicit release authorization, then verify the exact checked deployment.

## Acceptance Criteria
- [ ] Preview publication is authorized and current GitHub checks and Vercel status match the published commit.
- [ ] Owner phone observations are distinguished from automated/browser verification.
- [ ] Any authorized Production release uses checked main and preserves the separate Preview environment.

## References
- [Integrated verification](06-mobile-expense-preferences-integrated-verification.md)
- [Vercel portability](../../adr/004-vercel-and-portability.md)
- [Production guide](../../docs/production-and-iphone.md)
