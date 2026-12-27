# 03 — Publish and verify Preview

## Goal
Make the approved save indicator available to the owner on the existing isolated test URL.

## Track
Checked feature delivery and About release preparation.

## What Exists
Step 02 accepted locally. The stable Preview branch gate points to the previously completed annual workbook branch.

## What to Build
Move the existing exact Preview guard to the approved feature, retain denial of all prior branches, and prepare About 2.6.0 with a two-sentence summary. Run focused TDD for the guard and new metadata, then full checks and deliver the exact feature commit using Foundation. Verify deployment identity, health and frontend assets.

## Acceptance Criteria
- [x] Focused RED/GREEN recorded, full repository checks pass and the exact feature commit is published through the existing checked workflow.
- [x] Existing stable Preview resolves to the verified new assets, with synthetic data only. No merge, change to active Production or live expense writes.

## References
[Architecture](feature-architecture.md) · [Verification](02-floating-save-feedback-verification.md) · [Release](../../docs/production-and-iphone.md)
