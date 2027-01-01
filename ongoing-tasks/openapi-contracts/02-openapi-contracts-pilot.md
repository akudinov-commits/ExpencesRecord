# 02 — OpenAPI contracts — Establish the contract

## Goal
Prove the selected standard works across the documentation tools.

## Track
Developer tools

## What Exists
Fastify auth callback and POST /api/expenses/preview, package.json and package-lock.json.

## What to Build
- Draft docs/api/openapi.yaml and docs/api/google-setup.openapi.yaml using OpenAPI 3.2.1. Define reusable primitives, safe examples, cookie security and operation IDs. Evaluate pinned development tools for validation and rendering.

## Acceptance Criteria
- [ ] Validate both files locally and inspect expense preview, both callbacks, redirect headers, cookies and errors in local Swagger UI.
- [ ] Record tool versions and compatibility evidence. Resolve unsupported constructs before scaling out, preserving the agreed standard.

## References
- [Architecture](feature-architecture.md) and [execution protocol](../../prompts/execution.md)
- [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html)
- Depends on: [Audit the API](01-openapi-contracts-inventory.md) must be accepted first.
