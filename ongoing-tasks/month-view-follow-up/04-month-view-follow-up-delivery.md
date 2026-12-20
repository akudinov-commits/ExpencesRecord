# 04 — Month view follow-up — Quality and delivery

## Goal
Prepare minor release 2.4.0 with final checks and checked release through existing workflow.

## Track
Quality and delivery.

## What Exists
Version record, Foundation checks, stable Preview alias and approved Production workflow.

## What to Build
- Update About to 2.4.0 and two-sentence change summary, run required full check and audit.
- On explicit Preview approval move checked alias guard, publish and verify exact source. Owner iPhone feedback precedes separately authorized main merge and Production promotion, then safe cleanup.

## Acceptance Criteria
- [ ] Prior steps accepted; observed TDD evidence and final npm run check pass; About version and summary verified.
- [ ] Actual checked Preview and endpoint/auth checks pass; owner can review physical iPhone behavior.
- [ ] Explicitly approved Production release checked and verified with branch cleanup.

## References
- [Architecture](feature-architecture.md)
- [Execution](../../prompts/execution.md)
- [Production](../../docs/production-and-iphone.md)
