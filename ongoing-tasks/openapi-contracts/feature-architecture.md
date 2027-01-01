# OpenAPI contracts — Architecture Overview

## 1. Pipeline / Integration
Existing registrations and tests → audit → reviewed OpenAPI YAML → local reference and CI.
Future API changes → validated contract → failing behavior test → minimum implementation → passing test → refactor and rerun.

## 2. Component Diagram
```
docs/api/openapi.yaml              ─┬→ local Swagger UI ← developer browser
docs/api/google-setup.openapi.yaml ─┘
both definitions → validator and contract checks ← isolated Fastify routes and test responses
                           ↓
                  npm run check → GitHub Actions
```
Development tools consume the contracts independently of the deployed app. Existing controllers, application rules and infrastructure retain their responsibilities.

## 3. Data Flow
### 3.1 Inbound
Inventory each server independently. Distinguish the two Google callbacks by their server context.
### 3.2 Processing
Use the reviewed YAML as the source of truth. Compare registered routes in both directions and exercise responses with synthetic fixtures. Flag discrepancies for human review.
### 3.3 Query / Serving
Serve bundled Swagger UI assets and an explicit list of contracts on loopback. Keep the viewer out of Vercel delivery.

## 4. Data Stores Summary
Git holds the two proposed YAML definitions and developer instructions. Checks use ephemeral test data.

## 5. Extension Points
Add an operation under its server, reuse components within that document and extend the corresponding contract tests. Preserve the separate OpenAPI and application version numbers.

## 6. Security & Isolation
Document actual per-operation access, Origin and CSRF requirements. Use synthetic identifiers and examples. Exclude private financial data, workbook mappings and credentials. Disable external validation and request execution. Use fake provider ports for tests.
