# 04 — Category entry preferences — Production release

## Goal
Release the approved 2.2.0 category preference feature to Production.

## Track
Production delivery.

## What Exists
Checked stable Preview deployment dpl_GRE1EYf8afxo71xEoAis35Rknorv serves 2.2.0. Production serves 2.1.0 from dpl_3ESBgXnzoTmpFRv5UAikswhjTmib.

## What to Build
- Merge the approved feature into main and verify remote checks for the exact merged commit.
- Stage the exact checked source in Vercel's Production environment with domain assignment skipped and the intended publication date.
- Verify candidate version, category settings assets and anonymous health/auth boundaries before promoting. Verify actual live alias and login redirect after promotion.
- Preserve the stable Preview target and prior Production rollback deployment. Clean up the merged feature branch locally and remotely after verification.

## Acceptance Criteria
- [ ] Exact checked main runtime content matches reviewed Preview.
- [ ] Production candidate is READY and serves 2.2.0 with correct date and category preference assets; existing health and protected endpoints behave as expected.
- [ ] Live Production points to the verified deployment, exact Google callback and anonymous denial verified.
- [ ] Stable Preview remains available, rollback deployment retained, and merged branch safely removed after verified checks.

## References
- [Production and iPhone setup](../../docs/production-and-iphone.md)
- [Branch lifecycle](../../docs/methodology/task-workflow.md#branch-lifecycle)
