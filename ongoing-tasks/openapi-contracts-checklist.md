# OpenAPI contracts and local Swagger UI

## Goal
Document every app and local setup endpoint. For new or changed API behavior, validate the OpenAPI definition before writing a failing test, implementing and refactoring.

## Scope
- **In scope:** Two private OpenAPI 3.2.1 contracts, local Swagger UI, automated checks and workflow guidance.
- **Out of scope:** Changing business behavior, public documentation hosting, live Google operations and deployment.
- **Dependencies:** [TDD](../adr/006-tdd-and-feature-scope.md), [household authentication](../adr/011-two-person-expense-entry.md), [task workflow](../docs/methodology/task-workflow.md).

## Architecture
[Feature architecture](./openapi-contracts/feature-architecture.md)

## Steps
- [x] [01 — Audit the API](./openapi-contracts/01-openapi-contracts-inventory.md)
- [x] [02 — Establish the contract](./openapi-contracts/02-openapi-contracts-pilot.md)
- [x] [03 — Document every operation](./openapi-contracts/03-openapi-contracts-coverage.md)
- [x] [04 — Add local Swagger UI](./openapi-contracts/04-openapi-contracts-viewer.md)
- [x] [05 — Enforce contract checks](./openapi-contracts/05-openapi-contracts-checks.md)
- [x] [06 — Adopt contract-first TDD](./openapi-contracts/06-openapi-contracts-workflow.md)

## Notes
2027-01-01 — User agreed to the six-step plan and requested scaffolding on feature/openapi-contracts. Initial estimate is 14 app operations plus local setup. Start with the audit. Existing behavior uses baseline verification. New tooling behavior requires observed RED, GREEN and refactor checks. Record dated evidence per step here. CI verifies coverage and conformance for exercised cases. Reviewers verify work order.

### 01 — Registration audit, 2027-01-01
Read-only review of apps/api/src/api/routes, controllers, bootstrap/create-app.ts, google-setup-server.ts, api/index.ts and vercel.json against apps/api/test/api/*.test.ts. Documentation baseline, no behavior change. Fully composed app on configured origin uses 14 explicit registrations plus implicit health HEAD. Vercel forwards /api/(.*) to /api/index, which can return 503 before Fastify. Unknown paths use 404. Inventory by handler and test stem:

| Method and path (app) | Access | Handler and effect | Test |
|---|---|---|---|
| GET and HEAD /api/health | public | healthController, status, HEAD without body | health, auth |
| GET /api/auth/login | public | auth.login starts OAuth and sets flow cookie on canonical host | auth |
| GET /api/auth/callback | public, flow checked | auth.callback clears flow, redirects, establishes session on success | auth |
| GET /api/auth/session | session | auth.session reads CSRF | auth |
| POST /api/auth/logout | protected write | auth.logout clears cookie | auth |
| GET /api/expense-context | session | expenseContext reads mapping and totals | expense-context |
| GET /api/expense-overview | session | expenseOverview reads grid | expense-overview |
| GET /api/expense-statistics | session | statistics reads totals | expense-statistics |
| POST /api/expenses/preview | protected write guard | expenses.preview reads and plans | expenses |
| POST /api/expenses | protected write | expenses.save saves amount and optional comment | expenses |
| POST /api/expenses/comments | protected write | expenses.comment retries comment only | expenses |
| POST /api/expenses/edit/snapshot | protected write guard | expenseCellEdit.snapshot reads current state | expense-cell-edit |
| POST /api/expenses/edit/preview | protected write guard | expenseCellEdit.preview plans replacement | expense-cell-edit |
| POST /api/expenses/edit | protected write | expenseCellEdit.save updates cell or comment | expense-cell-edit |

Protected POSTs require session, matching Origin and CSRF. Local operator server (Host localhost:5173, google-setup-server.test.ts) has GET / to begin consent, GET /api/auth/callback to store completion and redirect, GET /complete to render HTML and signal the operator. Include health HEAD separately. Other GETs disable HEAD. Check setup HEAD, premature completion and repeat callback with synthetic fixtures in step 05. Compare fully wired servers independently, excluding hosting rewrites and fallbacks.

### 02 — Pilot
Documentation and tool evaluation, no behavior change. Node 24.22.3, YAML, @hyperjump/json-schema 1.18.1 bundled OpenAPI 3.2 schema-base accepted both 3.2.1 pilots. Swagger UI 5.36.0 in jsdom rendered the two separate callbacks, Location and Set-Cookie, protected expense preview with Origin and CSRF, examples and errors. jsdom lacks scrollTo. Real viewer check follows in 04. Use Hyperjump for the document schema after Ajv dynamic-reference incompatibility in the pilot. Ajv 8.20.0 matches the existing lock version for instance validation. git diff --check passed for tracked changes.

### 03 — Complete contracts
Baseline documentation only. Reviewed the route groups, read vs write effects, auth callback and protected operations, edit projection, failure and conflict mappings. Removed unrelated catch-all status lists from read and logout operations. Both documents passed Hyperjump OpenAPI 3.2 validation. Local Ajv 2020 check passed 45 app and 8 setup media examples after component reuse. Method/path totals 15 and 3. Step 05 will check registered pairs and injected responses independently.

### 04 — Loopback reference
Node 24.22.3: node node_modules/vitest/vitest.mjs run tests/delivery/openapi-viewer.test.ts. RED on runnable fallback: named viewer expected 200 got 404 and POST expected 405 got 404. GREEN 3/3. Changed Host probe to node:http to exercise actual Host, rerun 3/3. TypeScript and scoped ESLint passed. Served assets in jsdom with matchMedia shim showed both definitions, synthetic examples, zero Try it out controls and only loopback definition requests. Reviewed allowlist, Host guard, CSP and local-only assets. Build passed and viewer markers absent from web output. Verification used DOM simulation and source inspection, no hosted check.

### 05 — Contract gate
- RED: node node_modules/vitest/vitest.mjs run tests/delivery/openapi-checks.test.ts. Three intended failures against empty checks: missing undocumented POST /extra, malformed document accepted and undocumented 500 accepted.
- GREEN: same command 3/3 after implementation. Strengthened the response checks following audit. RED: node node_modules/vitest/vitest.mjs run tests/delivery/openapi-conformance.test.ts -t 'success checks fail' resolved 200 instead of rejecting expected 201. GREEN after requiring per-case status: npm run check:api passed both definitions and 11 tests in two files. Added date format validation and checked configured roots, redirect targets, cookies and recovery cases. Focused types and lint passed.
- Rerun: VITEST_MAX_WORKERS=1 npm run check passed both contracts, 11 focused tests, types, lint, 1,239 tests across 89 files, dependency boundaries and workspace builds. Existing GitHub Actions workflow invokes npm run check, inspected locally. No hosted run requested. Coverage is synthetic for 15 application operations and 3 setup operations with selected errors, not an exhaustive proof of every response variant.

### 06 — Governance acceptance
Guidance and templates only, verified by inspection. Walked through the proposed GET /api/expense-statistics query option in docs/api/README.md against the new checklist field and execution prompt. A validated contract diff precedes RED. The route comparison follows implementation. Audit requires human chronology review. Updated the template's second placeholder to plain text because its step file does not yet exist. Rechecked 93 relative links in changed Markdown, identical shared instruction hashes, git diff --check and scope. Runtime source and hosted settings untouched. Full gate recorded in step 05. Ready for human review on the feature branch.

### Production delivery — 2027-01-01
User authorized Production. Merged 1f9806265f373fac56336e6e6ca6697f999de222 into 65fca2dc575738cecb3305d63e67f09f54988a1f with identical tree. [Main checks](https://github.com/akudinov-commits/ExpencesRecord/actions/runs/53160340469) passed and Preview correctly skipped. Exported 529 tracked files with private settings scan and staged with --prod --skip-domain using the original 2.6.0 publication date (2026-12-27). Verified deployment dpl_4ba4XHTrzDU8GjhnL4zNfmSig1ie before promotion and confirmed the same Ready deployment on the stable alias afterward. Candidate /openapi.yaml returned 404. Production JS and CSS hashes matched the staged assets. Stable and staged health, redirect, anonymous/unlisted access, both synthetic household sessions and read-only contexts, statistics and monthly grids matched the reference. No expense writes. Previous Ready deployment retained for rollback. Developer documentation stays local. Real Edge verification of the local viewer was inconclusive after a desktop timeout, both definitions rendered in jsdom.
