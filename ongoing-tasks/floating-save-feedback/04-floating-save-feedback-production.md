# 04 — Checked Production publication

## Goal
Publish the approved floating feedback to the live household app.

## Track
Sol delivery of the reviewed feature, read-only verification and merged branch cleanup.

## What Exists
Stable checked Preview version 2.6.0. Production 2.5.0 remains available for rollback.

## What to Build
Integrate the reviewed feature into main and verify the exact GitHub checks. Export the checked commit without local private files. Stage with the current publication date, verify the release and protected read-only contexts, then promote the exact Ready deployment. Verify stable Production and preserve the test alias. Check merge dependencies before normal branch removal.

## Acceptance Criteria
- [ ] Checked main includes the approved source, with identical feature behavior, publication date and correct hosted frontend.
- [ ] Production, authorization and both annual data contexts verified read-only. Preview remains separate and prior release retained.
- [ ] Delivery evidence and merged branch cleanup recorded.

## References
[Architecture](feature-architecture.md) · [Preview](03-floating-save-feedback-preview.md) · [Release](../../docs/production-and-iphone.md)
