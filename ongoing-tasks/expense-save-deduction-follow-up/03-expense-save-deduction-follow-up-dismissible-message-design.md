# 03 — Expense save feedback and Edit deduction follow-up — Add dismissible messages to the shared design system

## Goal

Give every user-facing feedback message a consistent close control while keeping the operation state meaningful.

## Track

Shared UI, cross-screen integration and TDD. Follows step 02.

## What Exists

- Notice and Status carry feedback and announcements. Field links validation messages to inputs.
- Sign-in, Add, Edit, review, comment recovery and Settings also compose feedback and operation status.

## What to Build

- Inventory user-facing feedback across the app, including success, information, progress, warnings, errors, and inline validation. Apply the same small × and accessible dismiss action throughout those messages.
- Keep dismissal local to the displayed occurrence. Maintain accurate busy and invalid states, required review, safety checks, and independently reachable retry or recovery actions.
- Update docs/design-system.md and the local gallery with message variants, close affordance, focus, announcements, wrapping and touch sizing. Preserve accessible field-description associations as messages are hidden or shown.

## Acceptance Criteria

- [ ] Keyboard, touch and screen-reader users can dismiss each feedback type with a labeled action and at least a 44 px touch target.
- [ ] Closing a message preserves associated validation, save/review requirements and available retry or recovery actions.
- [ ] A new occurrence can show the same message again. Closing one visible message leaves other messages available.
- [ ] The design system and gallery document or demonstrate the same feedback behavior. Tests show meaningful RED and GREEN before acceptance.

## References

- [Design system](../../docs/design-system.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Execution protocol](../../prompts/execution.md)
