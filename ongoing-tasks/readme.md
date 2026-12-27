# Ongoing tasks

Completed [floating save feedback](floating-save-feedback-checklist.md). Production 2.6.0 verified on 2026-12-27. Retained for owner review before archival.

Completed [annual workbook 2027 setup](annual-workbook-2027-setup-checklist.md). All six steps accepted, version 2.5.0 verified in Production on 2026-12-23, feature branch deleted. Retained for human completion review before archival.

Released [Month view follow-up](month-view-follow-up-checklist.md) in 2.4.0 on 2026-12-20. Unified cell-details popup, existing comments and passive indicator, explicit Add/Close, weekend foreground only, and reusable checkbox Apply footer. Exact checked Production release, stable Preview and merged branch cleanup verified. Owner Production iPhone review pending.

Released [Month view](expense-overview-checklist.md) in 2.3.0 on 2026-12-19. Read-only monthly grid, favorite category icons, reusable checkbox dropdown, frozen date/header/visible totals, warmer weekend date cells and deliberate double-tap Add handoff. Exact checked Production release, stable Preview and merged branch cleanup verified. Owner Production iPhone review pending.

Released [category entry preferences](category-entry-preferences-checklist.md) in 2.2.0 on 2026-12-19. Checked Production, stable Preview and merged branch cleanup verified. Owner iPhone review pending.

Released [category icons and currency flags](expense-picker-icons-checklist.md) in 2.1.0 on 2026-12-07. Production and branch cleanup are verified. Signed-in iPhone review remains open.

Released [CHF chart, amount display and release information](statistics-and-release-info-checklist.md) in 2.0.0 on 2026-12-06. Production and branch cleanup are verified. Signed-in iPhone review remains open.

Completed and archived [two-person expense entry](archive/two-person-expense-entry-checklist.md). Five steps cover the new Google client, access for two accounts, changed-cell review, test-workbook checks and the Production switch.

Planned [mobile expense preferences](mobile-expense-preferences-checklist.md): mobile favorites, three currency modes, and the human-facing README upgrade. The scaffold is ready for implementation.

Planned phone follow-up: [Expense save feedback and Edit deduction](./expense-save-deduction-follow-up-checklist.md). Six steps cover reproduction, menu and message design, save feedback, Edit deductions and Preview verification.

Latest completed feature: [Same-day category deductions](same-day-category-deductions-checklist.md). All six steps are accepted under ADR 009. The [stable Preview](https://expences-record-auth-preview.vercel.app) serves checked commit `7369645`, and [Production](https://expences-record.vercel.app) serves checked main merge `071fb93`. December 2026 is active in Production.

Completed [app navigation](app-navigation-checklist.md): Home, Settings and Sign out are live in Production. Release evidence is in the feature checklist.

Every change beyond a simple 2–3-line mechanical edit gets a named feature here before work. Every behavior/security/architecture/dependency/formula/deployment change needs one regardless of size. One cohesive feature may cover many files; do not fragment changes to bypass the rule.

Use [task-workflow.md](../docs/methodology/task-workflow.md): `{feature}-checklist.md` + `{feature}/feature-architecture.md` + ordered `NN-{feature}-<short-kebab>.md` specifications. Plan the scope upfront, link only existing steps, record TDD/check evidence in checklist Notes, and obtain human review before archiving. No separate plan or task summary.

## Agreed initial-scope roadmap

Approved by the user on 2026-11-24. The order below is the agreed high-level plan; features 1-4 are complete and merged into main under explicit user approval; authentication has checked Preview and verified real owner sign-in/logout. Each later feature gets its own template-based checklist, architecture and steps when authorized. No separate `plan.md` is used.

| Order | Feature | Intended result | Status |
|---|---|---|---|
| 1 | [Application foundation and delivery](application-foundation-checklist.md) | React/TypeScript and Fastify foundations, separated layers, runnable tests/import guards, GitHub checks and prepared Vercel preview delivery | Complete; merged/pushed to main with verified CI and protected Preview; retained for review |
| 2 | [Google login and private access](google-login-private-access-checklist.md) | Google sign-in/logout, single-user authorization and approved server-side Sheets access; explicitly design session/CSRF and public login/callback exceptions | All seven steps complete; Accepted ADR 003 implemented; checked Preview and real owner sign-in/logout verified; merged into main under explicit user approval; retained for reference |
| 3 | [Spreadsheet mapping and configuration](spreadsheet-mapping-configuration-checklist.md) | Read categories/currencies; map dates/months/cells and currency-rate references; configure annual workbooks including user-created 2027 workbook | All seven steps complete; real read-only discovery, TDD, controlled Google, checked Preview and signed-in owner context verified; user-approved merge to main dca8987; records retained |
| 4 | [Safe expense registration backend](safe-expense-registration-backend-checklist.md) | Application-owned formula/FX-preserving additions and optional cell comments; preview/recheck selected cells, warn about possible duplicates, allow past dates and report ambiguous/partial-comment outcomes | All five steps complete; merged into main under explicit approval; checked Preview, controlled hosted writes/comments/security and real-owner browser save verified; retained for human review |
| 5 | [Daily expense entry and reusable design system](daily-expense-entry-ui-checklist.md) | Reusable UI tokens/components plus current/past entry, optional comments, selected-cell review/warnings and truthful save outcomes | Reviewed and merged/pushed to main as 210d806 under explicit user approval; implementation and follow-ups verified with 734 tests and checked Preview |
| 5a | [Expense cell Edit](expense-cell-edit-checklist.md) | Structured/custom editing of an existing cell and its latest comment, reusing Add design and fresh-state review | Six-step plan agreed; scaffold only; explicitly before mobile preferences |
| 6 | Mobile preferences | Remember preferred categories/currencies locally on mobile; no desktop/server synchronization | Approved roadmap only |
| 7 | iPhone PWA and release readiness | Home Screen installation, safe areas, light/dark appearance, update handling, complete authenticated-flow verification and production delivery | Production/Home Screen installation and owner sign-in complete; broader device lifecycle/update verification remains |

Cross-feature rules: TDD for every behavior change; HTTP-only controllers; application-owned business policy and ports; mechanical infrastructure adapters; unchanged spreadsheet structure/formulas/formatting; controlled fixtures/test workbook before production verification. No transaction history, reporting, offline submission queue, spreadsheet redesign or additional database in the initial scope.

Foundation interview/tooling choices were reconciled in feature 1 step 01. Feature 2 resolved its Google design in Accepted ADR 003 before implementation. Google flow/access decisions belong to feature 2; actual sheet mappings to feature 3; safe concurrent/idempotent writes to feature 4. Do not treat roadmap approval as approval of unselected libraries or mechanisms.

[Expense Statistics](archive/expense-statistics-checklist.md) is complete and live in Production. Its archived record contains the release and workbook verification.

[Statistics category sorting](archive/statistics-category-sort-checklist.md) is complete and live in Production.

## Current features
- [Expense cell Edit](expense-cell-edit-checklist.md) — scaffold only, before preferences; six unchecked steps, structured/custom modes and latest-cell-comment-only policy recorded; design/discovery before implementation.
- [Production release and iPhone setup](production-release-iphone-setup-checklist.md) — main merge and real-workbook Production are verified with 736 tests and actual deployment/security/read-only checks; all four steps complete after user-confirmed iPhone installation and Google sign-in.
- [Realistic test workbook mock](realistic-workbook-mock-checklist.md) — all three steps complete: synthetic Sep/Oct/Nov/Totals, 25 categories/eight currencies, exact old-sheet preservation, FX change/revert, 734 tests and checked Preview/read-only hosted verification passed. Retained for review on the UI branch.
- [Recorded expense context and test playground](recorded-expense-context-checklist.md) — all three steps complete: daily amount/formula note, November 2026/six-category test playground, 734 tests, checked Preview and real-owner read-only review passed; retained on the UI review branch.
- [Expense date control](expense-date-control-checklist.md) — both steps complete: one native Date field, preserved weekday/Today/Past and safe saving; 707 tests, checked Preview and actual native-picker inspection passed. Retained for review on the existing UI branch.
- [Daily expense entry and reusable design system](daily-expense-entry-ui-checklist.md) — reviewed and merged/pushed to main as 210d806, including its follow-ups. Production/Home Screen release is verified separately in the release checklist; current suite has 736 tests. Original detailed test/browser evidence remains in each feature checklist.
- [Safe expense registration backend](safe-expense-registration-backend-checklist.md) — Safe expense registration is implemented, locally/Preview verified and merged into main under explicit user approval on 2026-11-26. Application owns bounded formula/FX planning, selected-cell preview, configured past dates, advisory duplicate warnings, acknowledgment and final-read comparison under Accepted ADR 007. Protected POST /api/expenses/preview, /api/expenses and /api/expenses/comments use existing owner/Origin/CSRF protection. Separate owner write consent and controlled synthetic N17/O17 tests passed locally; actual cell comments are visible in Google Sheets. Writes default disabled. The user approved Preview-only writer settings and feature publication on 2026-11-26. The three private Preview settings are stored for the isolated 2020-01-15 N17/O17 fixture. Feature commit a94277f is pushed; actual GitHub checks and checked Node 24 Preview delivery passed. Hosted synthetic-session writes/comments/security/privacy checks and the real signed-in owner browser save/read-back are verified. All five expense-backend steps are complete; records remain in place for human review. The user explicitly approved merging this feature into main on 2026-11-26 (merge 367d72d), with the final real-browser verification subsequently completed. Real-workbook activation and Production release remain separate.
- [Spreadsheet mapping and configuration](spreadsheet-mapping-configuration-checklist.md) — all seven steps complete; configuration, bounded reader, application and protected API verified with 400 tests, controlled Google integration, checked Preview and real signed-in owner context. User-approved merge to main completed as dca8987; records retained without archive.
- [Google login and private access](google-login-private-access-checklist.md) — all seven steps complete and merged into main under explicit user approval; CI/Preview, real owner sign-in/logout and controlled read-only Sheets probe verified; retained for reference.
- [Application foundation and delivery](application-foundation-checklist.md) — all six steps complete, merged/pushed to main; CI and checked Preview verified; retained for completion review.
- [Repository bootstrap](repository-bootstrap-checklist.md) — documents applied; structural checks passed; the previously missing tooling/layout interview topic was reconciled through explicit user approval in foundation step 01. Bootstrap inputs remain for review.

## Templates
[_template/_template-checklist.md](_template/_template-checklist.md) and [_template/_template/feature-architecture.md](_template/_template/feature-architecture.md) are generic examples. Copy and adapt them; do not copy illustrative links to files that do not exist. The current project rules override template examples.


Current execution (2026-11-28): the user requested implementing [expense cell Edit](expense-cell-edit-checklist.md). Work is on feature/expense-cell-edit; step-01 design/source-test proposal is prepared for approval. Continue the six ordered steps using the explicit design/contract gates. No source, tests, provider data/settings or deployments changed during design preparation; all steps remain unchecked.

Edit progress (2026-11-28): step-01 design is approved, amended to allow an optional first comment when none exists; step-02 read-only discovery/contracts are next. The earlier design-pending/all-unchecked statements are historical. No application code or deployment changed.

Current Edit state (2026-11-28): steps 01–04 are locally complete under Accepted ADR 008 (879 tests, builds, types/lint/boundaries, synthetic actual-UI layouts and real-test read-only snapshot/preview). Controlled step-05 Sep S12/Y12 setup awaits the exact approval recorded in the checklist. No live Edit writes, publication, merge, Production update or archive.

Edit integration complete (2026-11-28): steps 01–05 passed, including the explicitly approved isolated Sep S12/Y12 native Google tests and preservation/recalculation/conflict checks. Step 06 Preview-only branch/alias publication is prepared for approval. Hosted Edit, owner phone review, main merge and Production remain unperformed. See the active checklist; do not rerun the completed mutation harness.

Edit Preview publication is approved (2026-11-28) for feature/expense-cell-edit and the existing stable test alias only. Guard RED/GREEN and all 880 local tests/checks passed; actual remote CI/Preview verification is now in progress. No main merge or Production release.

Edit is live on the checked test Preview at https://expences-record-auth-preview.vercel.app (implementation 8b35ae8; GitHub run 46148471155 succeeded). Hosted read-only/security/privacy checks passed and Production is unchanged. Phone review: 11 September 2026 -> Electronics or Kiev UAH -> Edit. Owner review and main/Production release remain pending; keep step 06 unchecked.

Edit Production release (2026-11-28): the user explicitly approved publishing Edit. Main merge a684505 passed GitHub run 46161003844 and is live at https://expences-record.vercel.app. Exact READY Production metadata, Edit assets, owner read-only snapshot/unchanged preview, login/default-denial/Origin/CSRF and client/log privacy passed with zero spreadsheet writes. Preview and existing private settings are unchanged. Detailed physical-phone results are unreported; release signoff is recorded separately and the feature remains visible for that review. Local Codex-only instruction work was excluded from this release.

App navigation Production release (2026-11-29): [app navigation](app-navigation-checklist.md) is live at https://expences-record.vercel.app from checked main c65f7d7; GitHub run 46223670451 passed. Automated Production verification confirmed the checked navigation assets, preserved Preview alias, health/login/install and access controls, read-only owner context/Edit preview and privacy checks with zero spreadsheet writes. These checks used a manufactured owner session; physical-phone acceptance remains unreported.
