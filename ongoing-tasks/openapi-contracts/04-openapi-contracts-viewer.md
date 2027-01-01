# 04 — OpenAPI contracts — Add local Swagger UI

## Goal
Provide a read-only browser reference for developers.

## Track
Developer tools

## What Exists
Both contracts, package.json, scripts/ and docs/api/README.md.

## What to Build
- Plan npm run docs:api with loopback-only serving of bundled assets and the two named definitions. Disable submission and remote validation. Document startup and shutdown.

## Acceptance Criteria
- [ ] Open and switch both definitions locally, inspect populated examples and confirm Try it out is unavailable.
- [ ] Verify local-only browser requests, restricted file serving and absence from the production bundle and routes.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: [Document every operation](03-openapi-contracts-coverage.md) must be accepted first.
