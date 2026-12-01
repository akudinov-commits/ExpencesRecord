# 01 — Expense amount formatting — Group digits while editing

## Goal

Display a large amount such as 1 234 567.00 while the field is being edited.

## Track

Frontend

## What Exists

- Add and structured Edit both use Field and TextInput with a decimal keyboard.
- Add validates and canonicalizes a draft before queuing or previewing. Structured Edit sends its amount rows through the existing edit preview contract.

## What to Build

- Reuse TextInput in a shared AmountInput and apply it to Add and structured Edit. Document it in the design system.
- Group integer digits by threes while typing and pasting. Preserve decimal precision and native field semantics.
- Preserve normal insertion, deletion and replacement near digit-group boundaries. Pass plain amount text through the existing draft and API paths.

## Acceptance Criteria

- [ ] Add and structured Edit show spaced thousands while the relevant field is focused and send plain decimal amounts through the existing preview contracts.
- [ ] Grouped paste, decimal entry, and caret behavior around grouping spaces have focused regression coverage.
- [ ] Existing validation, currency and custom formula flows remain covered, and the full repository check passes.

## References

- [React PWA recipe](../../../docs/methodology/react-ui.md)
- [Design system](../../../docs/design-system.md)
- [Execution protocol](../../../prompts/execution.md)
