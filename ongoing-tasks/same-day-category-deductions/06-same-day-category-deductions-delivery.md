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
- [x] Preview publication and alias routing follow explicit approval, observed guard TDD if changed, passed exact-source CI and actual hosted verification; no automatic release is inferred.
- [x] Owner-review observations are recorded separately from synthetic sessions/browser checks and explicit release signoff; no physical-device result is fabricated.
- [x] No successful financial test writes target the real workbook and no credential/mapping upload is performed without specific authorization.
- [x] Main merge/push/Production remain pending until authorized; if released, verify exact checked deployment and unchanged Preview settings/alias with read-only checks.
- [x] Sol records actual source/run/deployment evidence and outstanding gates, ticks only accepted work, and retains the feature for human review before archive.

## Approved Preview publication

Move permission to assign `expences-record-auth-preview.vercel.app` in `scripts/assign-auth-preview.ts` from `refs/heads/feature/app-navigation` to `refs/heads/feature/same-day-category-deductions`. Update the routing tests to require the deduction branch, deny the navigation branch and retain the existing Production, unapproved alias and deployment URL checks.

The owner approved pushing `feature/same-day-category-deductions` and publishing it to the existing Vercel Preview for phone testing after the workbook test passed. The existing Foundation workflow runs the required checks before building a Preview. Verify the checked commit, deployment, stable alias, health, signed-out access control and reuse of the isolated workbook. The September 29 Supermarket and Duty Free fixtures provide a populated deduction for the owner's Preview review.

Terra observed the new routing tests fail against the old guard (13 failed, 8 passed). After changing the allowed branch, all 21 focused tests passed with pinned Node. Sol reviewed the exact guard and test diff and verified the Preview and Production alias baselines through the read-only Vercel API.

## Verified Preview

- [Foundation run 46250621964](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46250621964) passed its checks and Preview jobs for commit `7369645bad5150ba9986400b71b52bb3d65599d4`. Vercel reported that branch and exact commit Ready at the [Preview deployment](https://expences-record-ac5vpl1g5-akudinov-7567.vercel.app). The [stable Preview](https://expences-record-auth-preview.vercel.app) pointed to it. The Production alias matched its baseline.
- The hosted health endpoint returned 200. Both browser assets matched the local build. Seven private endpoints denied signed-out access, and the existing account, origin and CSRF protections passed three rejection checks. The Google callback remained bound to the stable Preview. A synthetic owner session read the isolated September 29 fixture and opened the removal review. A fresh snapshot confirmed the review had left the source cell unchanged. The asset and 33 runtime record scans found no configured private values or financial request payloads.
- On the phone, open [Preview](https://expences-record-auth-preview.vercel.app) and select September 29, 2026 and Supermarket. The existing total is 95 KZT. Deduct category shows the linked Duty Free amount of 30 KZT. Edit lets the owner change or remove the link and review the resulting formula before saving.
- The hosted Preview checks made no spreadsheet writes.

## Verified Production release

- The owner explicitly approved merging to `main`, pushing to origin and deploying to Production. No feature-specific physical iPhone observation was reported. The merge `071fb93a394e4db6744a84bbf9cbd1aca000f5af` preserved the verified Preview application and added its evidence notes. [Foundation run 46252235473](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/46252235473) passed checks for that exact main commit and skipped Preview.
- [Production](https://expences-record.vercel.app) pointed to the Ready [deployment](https://expences-record-h4nsh7pr1-akudinov-7567.vercel.app) for the checked merge. Preview retained its deployment. The health and installation manifest checks passed, both browser asset hashes matched, six signed-out Add/Edit requests were denied, three account/origin/CSRF checks were denied, and the Google callback remained correct. Read-only owner context, snapshot and unchanged review passed. The asset scan and 23 runtime records had zero private-value or financial-payload matches. The release made zero spreadsheet writes and used the existing Vercel settings.
- Before the mapping update, Production returned 25 categories and eight currencies for November 28 and `month_not_configured` for December 1, 15 and 31. Read-only workbook inspection confirmed 31 December date rows, 25 category headers and compatible total formulas, and seven configured FX cells.

## December activation

The owner separately approved adding December to the sensitive Production-only mapping and redeploying. The scope check confirmed one setting changed and all other environment variables and the Preview alias were unchanged. Vercel reported the [new Production deployment](https://expences-record-3tl80006h-akudinov-7567.vercel.app) as Ready for the same checked application commit `071fb93`. The live health check passed. December 1, 15 and 31, plus the November 28 control, each returned 25 categories and eight currencies. These authenticated read-only checks wrote zero spreadsheet cells.

## References
- [Step 05](05-same-day-category-deductions-integration-verification.md)
- [Feature checklist](../same-day-category-deductions-checklist.md)
- [Vercel portability](../../adr/004-vercel-and-portability.md)
- [Production guidance](../../docs/production-and-iphone.md)
- [Execution protocol](../../prompts/execution.md)
