# 04 — Expense save feedback and Edit deduction follow-up — Dismiss successful Add confirmations after five seconds

## Goal

Confirm a completed save briefly and let the owner close the message sooner.

## Track

Add feedback lifecycle and TDD. Depends on step 03.

## What Exists

- The registration flow distinguishes a confirmed expense save, partial comment result, warning, failure and unknown outcome.
- Add uses live feedback and keeps the current selection after a confirmed save.

## What to Build

- Apply a five-second lifetime to a successful Add confirmation, including a completed save with a successfully added comment. Expose the shared × for earlier dismissal.
- Give each displayed success its own expiry. Clean up timers when the notice changes or the screen unmounts. Partial saves, warnings, errors and unknown results follow manual dismissal or resolution.

## Acceptance Criteria

- [ ] A confirmed Add success is announced, can close manually, and expires after five seconds with the next-entry selections still present.
- [ ] With fake timers, a prior success expiry leaves newer feedback and the current draft intact. Partial and uncertain outcomes stay available until dismissed or resolved.
- [ ] The tests demonstrate the missing behavior with RED and verify the implemented lifecycle with GREEN.

## References

- [Dismissible message design](03-expense-save-deduction-follow-up-dismissible-message-design.md)
- [Daily expense entry](../daily-expense-entry-ui-checklist.md)
- [Execution protocol](../../prompts/execution.md)
