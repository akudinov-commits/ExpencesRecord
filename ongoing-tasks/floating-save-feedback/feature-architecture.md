# Floating save feedback architecture

## Scope and boundaries
Use the existing React presentation and feature hooks. The shared UI primitive only renders a status, with CSS for motion and theme. Expense features decide when to show it from real request outcomes. No provider calls, persistent flags, new dependencies, or changes to API contracts and application logic. Follow [layer boundaries](../../adr/001-layer-boundaries.md), [preview and save](../../adr/007-expense-preview-and-write-limits.md) and [edit](../../adr/008-expense-cell-edit.md).

## Interaction
Valid Add Submit → check in progress → either review or save → confirmed check for about 500 ms → idle. Explicit Add confirmation and Edit Save changes start pending feedback immediately. Separate snapshot loading, form validation, and Edit review alone never count as a save. Pending and success render consistently across normal view transitions. Show one fixed floating status without layout shift or overlay dimming. Use app tokens and an accessible live status, no focus change or dismissal during a write. Reduced motion uses a static indicator. A later action supersedes the previous cue; stale timers cannot dismiss pending or newer feedback.

## Outcomes
A fully confirmed write earns the checkmark. Remove the ordinary Add success banner and avoid duplicate success decoration. Keep existing Edit result actions and durable semantics, distinct comment-only recovery, partial, no-change, conflict, authentication, warning and uncertain outcomes. Preserve user-entered drafts, existing locks and explicit review/retry controls. Never automatically submit or retry. Timers only govern the confirmed cue and are cleaned on unmount. Preserve theme and touch behavior.

## Preview delivery

Reuse the existing checked feature delivery pipeline and stable Google Preview alias with one exact feature reference. Use only the isolated test environment. Production routing and publication require separate authorization.
