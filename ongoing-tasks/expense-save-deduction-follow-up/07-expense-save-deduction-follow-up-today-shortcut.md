# 07 — Expense save feedback and Edit deduction follow-up — Add a Today shortcut

## Goal

Return the Add expense date to today with one tap beside the existing native Date field.

## Track

Frontend component, focused TDD and Preview verification. Part of the current feature after the initial checked Preview.

## What Exists

- Add uses a native date input. The field displays the weekday and distinguishes today and past dates.
- Expense draft owns the selected date and reloads the date context when it changes. The save lock protects the active draft.

## What to Build

- Put the native date input and its Today shortcut in one reusable expense Date component. Tapping the field opens the built-in calendar. Put an icon-only Today button next to it with a programmatic name, visible focus and at least a 44 px tap target.
- Resolve today's date in the phone's local time when the button is tapped. Use the existing date-change flow so the context refreshes for the new date and the amount and comment remain in the draft. When today is already selected, keep its existing date-specific choices.
- Use the existing visual language and verify the layout at a narrow phone width. Document the component in the design system and deliver through the existing checked Preview.

## Acceptance Criteria

- [ ] A past date can jump to the current local date by activating the accessible icon action. The date display and loaded context follow the new value.
- [ ] The native picker still works by touch and keyboard. Today neither opens it nor submits an expense, and the shortcut obeys the save lock.
- [ ] Focused RED and GREEN tests cover the shortcut and the existing date behavior. The checked Preview includes this step with the current feature.

## References

- [Feature architecture](feature-architecture.md)
- [Design system](../../docs/design-system.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Execution protocol](../../prompts/execution.md)
