# 03 — OpenAPI contracts — Document every operation

## Goal
Complete both contracts using audited behavior.

## Track
API documentation

## What Exists
Step 02 contracts, apps/api/src/api/ and apps/api/tests/.

## What to Build
- Group health, authentication, entry, editing, Month view and statistics. Describe inputs, limits, responses by status and media type, security exceptions, freshness checks, possible partial writes and recovery. Include synthetic examples and local setup pages.

## Acceptance Criteria
- [ ] Match every inventory entry to exactly one operation per server and validate examples against schemas.
- [ ] Review access, redirects, error codes and side effects against handlers and tests. Record unresolved differences separately.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: [Establish the contract](02-openapi-contracts-pilot.md) must be accepted first.
