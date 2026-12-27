# 01 — Implement accessible feedback for Add and Edit

## Goal
Make the current save state visible from anywhere in the form.

## Track
Web feature presentation and interaction tests.

## What Exists
Add already separates previewing and saving, including conflict refresh and comment-only recovery. Edit uses a shared busy lock for read, preview and write. Both have distinct outcome and recovery messages.

## What to Build
Prove missing floating feedback at the existing screen boundary. Implement the approved shared indicator with theme styles, actual mutation-bound timing, success-only checkmark, accessible status and reduced motion. Replace only redundant success and progress UI. Preserve existing workflow, entry reset and recovery semantics.

## Acceptance Criteria
- [x] Interaction RED then GREEN for pending auto-save, confirmation and Edit save including duplicate taps; no false success during review or non-success responses.
- [x] Success auto-clears around 500 ms with safe supersession and cleanup; warnings/errors actionable, retriable only through existing explicit flow.
- [x] No duplicate banner or added dependencies. No data access or financial behavior changes.

## References
[Feature architecture](feature-architecture.md) · [React UI](../../docs/methodology/react-ui.md) · [Execution](../../prompts/execution.md)
