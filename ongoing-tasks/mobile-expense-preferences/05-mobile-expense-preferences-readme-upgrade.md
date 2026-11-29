# 05 — Mobile expense preferences — Upgrade the repository README

## Goal
Help a first-time reader understand ExpencesRecord, find the code and follow its actual delivery flow.

## Track
Human-facing documentation. Complete before Preview publication.

## What Exists
- The root readme.md describes the project but mixes the overview with dated release updates.
- The architecture overview, feature checklists, operator guides and Foundation workflow already hold implementation and release detail.

## What to Build
- Write a plain introduction to the private iPhone expense app, with an example of adding, editing or deducting expenses. Explain that mobile preferences live on the device and expenses live in Sheets.
- Describe the frontend, backend, auth, Sheets, hosting and test stack. Make a repo map for web, controllers, application logic, infrastructure, tests, ADRs, ongoing tasks and deployment files.
- Add a Mermaid deployment diagram. Show a feature branch passing GitHub checks to Vercel Preview and the test workbook, and checked main reaching Vercel Production and the real workbook through an approved release.
- Keep useful setup and development links. Point readers to feature checklists for dated evidence.

## Acceptance Criteria
- [ ] The introduction and repo map can orient a first-time reader without relying on release history.
- [ ] Stack and paths match the current manifests and source tree.
- [ ] The Mermaid renders and accurately shows how checked Preview and approved Production use separate workbooks.
- [ ] Links resolve and the documentation contains no private settings, credentials or workbook IDs.

## References
- [Root README](../../readme.md)
- [Architecture overview](../../docs/architecture/overview.md)
- [Foundation workflow](../../.github/workflows/foundation.yml)
- [Production guide](../../docs/production-and-iphone.md)
