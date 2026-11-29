# 06 — Same-day category deductions — Delivery

## Goal
Publish the checked feature to Preview for owner review, then release only within separately authorized main/Production scope.

## Track
Delivery/review; depends on accepted steps 01–05. Sol controls publication, integration and acceptance; Terra may collect read-only evidence.

## What Exists
- Feature branch, checked source and retained TDD/integration/privacy evidence.
- Existing Preview uses isolated workbook settings; Production uses separate real-workbook settings.
- Current stable Preview routing guard is bound to feature/app-navigation; a new permitted branch requires tested deliberate adjustment and publication authorization.

## What to Build
- Prepare concrete feature-only push/Preview publication, exact alias-guard transition and hosted nonmutating check plan for approval.
- If approved, implement any behavioral routing change through observed Terra TDD, verify exact GitHub checks/deployment/alias and default-denial/privacy; preserve Production.
- Provide owner phone review instructions for selecting a populated deduction, reviewing/saving an intended test expense and checking later live recalculation.
- After explicit main/Production authorization, merge/push, require exact main checks, deploy checked source with existing settings and verify live metadata/assets/security/read-only access plus Preview separation.

## Acceptance Criteria
- [ ] Preview publication and alias routing follow explicit approval, observed guard TDD if changed, passed exact-source CI and actual hosted verification; no automatic release is inferred.
- [ ] Owner-review observations are recorded separately from synthetic sessions/browser checks and explicit release signoff; no physical-device result is fabricated.
- [ ] No successful financial test writes target the real workbook and no credential/mapping upload is performed without specific authorization.
- [ ] Main merge/push/Production remain pending until authorized; if released, verify exact checked deployment and unchanged Preview settings/alias with read-only checks.
- [ ] Sol records actual source/run/deployment evidence and outstanding gates, ticks only accepted work, and retains the feature for human review before archive.

## Approved Preview publication

Move permission to assign `expences-record-auth-preview.vercel.app` in `scripts/assign-auth-preview.ts` from `refs/heads/feature/app-navigation` to `refs/heads/feature/same-day-category-deductions`. Update the routing tests to require the deduction branch, deny the navigation branch and retain the existing Production, unapproved alias and deployment URL checks.

The owner approved pushing `feature/same-day-category-deductions` and publishing it to the existing Vercel Preview for phone testing after the workbook test passed. The existing Foundation workflow runs the required checks before building a Preview. Verify the checked commit, deployment, stable alias, health, signed-out access control and reuse of the isolated workbook. The September 29 Supermarket and Duty Free fixtures provide a populated deduction for the owner's Preview review.

Terra observed the new routing tests fail against the old guard (13 failed, 8 passed). After changing the allowed branch, all 21 focused tests passed with pinned Node. Sol reviewed the exact guard and test diff and verified the Preview and Production alias baselines through the read-only Vercel API.

## References
- [Step 05](05-same-day-category-deductions-integration-verification.md)
- [Feature checklist](../same-day-category-deductions-checklist.md)
- [Vercel portability](../../adr/004-vercel-and-portability.md)
- [Production guidance](../../docs/production-and-iphone.md)
- [Execution protocol](../../prompts/execution.md)
