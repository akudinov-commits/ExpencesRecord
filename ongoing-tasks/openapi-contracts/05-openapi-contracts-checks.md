# 05 — OpenAPI contracts — Enforce contract checks

## Goal
Detect malformed documents, missing routes and response drift.

## Track
Testing and CI

## What Exists
package.json, scripts/, tests/, Fastify injection tests and .github/workflows/foundation.yml.

## What to Build
- Use TDD for new checks. Validate both documents, compare actual method/path pairs both ways per server and check exercised response status, media type and schema using isolated fixtures. Wire into npm run check and CI.

## Acceptance Criteria
- [ ] Show invalid definitions, missing entries in either direction and mismatched responses fail for the expected reasons. Verify corrected fixtures pass.
- [ ] Record actual coverage and full local check results. Distinguish local workflow inspection from hosted GitHub results.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: [Add local Swagger UI](04-openapi-contracts-viewer.md) must be accepted first.
