# {Feature Name}

> Copy this file to `ongoing-tasks/{feature-name}-checklist.md`.
> Copy the sibling `_template/` folder to `ongoing-tasks/{feature-name}/`.
> Rename every `_template` / `feature-name` occurrence. Keep the numbering prefix on step files.

## Goal
One to three sentences. What changes for the user or system when this is done.

## Scope
- **In scope:** bullets
- **Out of scope:** bullets
- **Dependencies:** link to other checklists, ADRs, or services

## Architecture
See [feature-architecture.md](./_template/feature-architecture.md) for the big-picture overview: pipeline, component diagram, and data flow.

## Steps
- [ ] [01 — first step title](./_template/01-_template-first-step.md)
- [ ] 02 — next step title (planned · detail written before execution)
  - [ ] sub-bullet for in-step granularity that doesn't warrant its own step file

## Notes
API evidence in order: server and method/path → OpenAPI change and npm run docs:validate result → RED → implementation → GREEN → refactor and npm run check:api. For unrelated work record N/A.
Free-form log of decisions, blockers, links to PRs. Dated entries preferred (YYYY-MM-DD).
