# 01 — OpenAPI contracts — Audit the API

## Goal
Reconcile the initial count with actual HTTP registrations.

## Track
Backend

## What Exists
apps/api/src/api/routes/, controllers, google-setup-server.ts, api/index.ts and vercel.json.

## What to Build
- Record method, path, host, access, handler, side effects and test references in the checklist notes. Separate local setup from app traffic. Investigate implicit HEAD, fallbacks and hosting rewrites.

## Acceptance Criteria
- [ ] Reconcile all seven route modules and the setup server against tests by inspection.
- [ ] List discrepancies and any uncovered cases for review before documenting disputed behavior.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: approved feature scope.
