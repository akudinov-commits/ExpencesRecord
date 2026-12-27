# 02 — Verify mobile layout, accessibility and regression safety

## Goal
Validate the accepted design across iPhone sizes and presentation modes.

## Track
Local UI verification and repository checks.

## What Exists
The implemented expense saves and local synthetic test harness from step 01.

## What to Build
Exercise representative Add and Edit flows in the local harness with synthetic outcomes. Check positioning while scrolled and with mobile keyboard behavior where feasible, fast/slow responses, brief check, warning and failure visibility, light/dark tokens and reduced motion. Inspect the diff and run the full repository gate. Record any manual phone checks separately.

## Acceptance Criteria
- [x] Focused interactions and mobile visual checks support the intended result.
- [x] npm run check passes, including app builds and boundary checks; record observed evidence and limitations.

## References
[Implementation](01-floating-save-feedback-implementation.md) · [Feature architecture](feature-architecture.md) · [Execution](../../prompts/execution.md)
