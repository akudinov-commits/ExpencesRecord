# Production and iPhone setup

Production is https://expences-record.vercel.app, using one Household OAuth client, two approved Google identities and the real annual expense workbook. Each phone has its own session. The backend uses the workbook owner's separate Sheets grants. Ordinary local development and stable Preview use the Personal owner-only client and test workbook. The initial production deployment and read-only hosted/security checks passed; evidence and physical-device status are recorded in the [release checklist](../ongoing-tasks/production-release-iphone-setup-checklist.md).

## Installation
Open the production URL in Safari on iPhone. Use Share (or More, then Share), choose Add to Home Screen, enable Open as Web App if offered, and tap Add. Open the new ExpencesRecord icon and sign in with an approved household Google account. Home Screen and browser sessions can be separate, so verify login from the installed icon itself. No App Store or paid developer account is required. See [Apple's instructions](https://support.apple.com/en-az/guide/iphone/iphea86e5236/26/ios/26).

Verify category/currency choices, weekday/date, existing amount/formula/month total, Options appearance and safe-area layout. Only enter/save an actual intended expense; never use the real workbook for financial test submissions. A phone screenshot alone does not prove a completed save or fresh backend read-back. Record physical-device evidence separately from automated synthetic-session tests.

The owner confirmed completing Home Screen installation and Google sign-in on iPhone on 2026-11-28. This confirmation does not claim a financial submission or a full physical-device lifecycle audit.

## Current limits and future periods
Production version 2.6.0 (published 27 December 2026) covers January–December 2026 and January 2027. The app selects the annual workbook according to the chosen expense date. January 2027 has 25 categories and eight currencies, with audited daily, monthly, annual, category and CHF source totals. Lessons count toward spending and share the School chart group; refundable Utilities remain recordable and visible in Month view and are excluded from spending totals. February–December 2027 will need verified month mappings when their tabs are created. Historical 2026 data and statistics remain accessible. The private Production mapping uses the lossless compressed `gzip:` representation of the original JSON to comply with the Vercel aggregate environment capacity limit. Existing plaintext configuration remains supported in local development and Preview.

Basic Home Screen metadata/icons and existing safe-area styling are present. The app requires a network connection; it has no offline submission queue or service-worker cache. Reopening/reloading requests the deployed app normally; no background update guarantee is made. Mobile Expense preferences in Settings remembers favorites and the starting currency choice in the current phone browser or Home Screen app. Version 2.2.0 adds the same category modes: Remember last used, Always start with one selected category, or Ask each time. Existing seven-day login, approved-account authorization, Origin/CSRF protection and preview/recheck/unknown-outcome limits remain unchanged.

## Operator delivery
Production uses separate private origin/cookie keys and the existing delegated owner Sheets grants; values and real workbook IDs never belong in Git. The user explicitly authorized Production and real-workbook activation. The current release uses a deliberate production build/deploy of the exact checked main commit through the existing CLI. The Preview-only GitHub deployment workflow is unchanged; pushing main alone does not automatically publish Production. Verify actual main CI before building/deploying. The initial local prebuild hit Windows symlink permission errors, so the verified release used a clean git-archive export of checked main with vercel deploy --prod and Vercel's cloud builder. No local credential/private configuration file was uploaded in that source export. Preserve the Preview alias/settings and verify health, default route protection, exact Google callback, approved-account read context, unlisted-account denial and client/log isolation after deployment. The checked Household Production deployment uses main commit fb4dbf84b5d99481ea98520e001f2f6fd605e177. Its Google redirect was checked, both approved operator test sessions read existing December context, and an unlisted session received 403. The owner reported that both household members signed in on iPhone. The second member signed in on two iPhones and successfully registered an expense. Do not claim physical-device or Google login from a manufactured test session.

## App release information

Update the [release record](../apps/web/src/features/about/release.ts) with the next semantic version and a two-sentence change summary when preparing a new app release. The public app version starts at 2.0.0. Increment the major version for incompatible changes, the minor version for backward-compatible features, or the patch version for backward-compatible fixes.

Preview and local About show “Publication pending”. For a new Production release, pass the intended Asia/Qyzylorda publication date as a build input for the staged deployment. Use the original publication date when redeploying the same version. [Vercel deployment flags](https://vercel.com/docs/cli/deploy)

```text
vercel deploy --prod --skip-domain --build-env VITE_RELEASE_PUBLISHED_ON=YYYY-MM-DD
```

Verify the version and date in the candidate. For a new version, promote during the date included in that build and verify About at the Production URL. If the date changes before promotion, stage a fresh candidate with the correct date. Record the actual publication date with the checked commit and deployment in the feature checklist.

Version 2.5.0 was staged and promoted from checked main 426f462fe1b2a7e3e0165bf4ea600160dae7c181 on 23 December 2026. Both approved Household identities passed read-only Production checks for 2026 and January 2027, with exact prior 2026 statistics preserved. See the [annual workbook setup record](../ongoing-tasks/annual-workbook-2027-setup-checklist.md) for verification and rollback evidence.

Version 2.6.0 was staged and promoted on 27 December 2026 from checked main 4199f3cce448319107176dafadc1c07a4449ed5c. Add and Edit use a floating progress ring and a brief check on confirmed success. Reload or reopen the app and check About for the installed version. Both authorized Household operator sessions verified the existing December and January read paths. See [floating save feedback](../ongoing-tasks/floating-save-feedback-checklist.md) for deployment and rollback evidence.
