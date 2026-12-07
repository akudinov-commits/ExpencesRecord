# 01 — Expense picker icons — Implement and verify shared pickers

## Goal

Show recognizable icons in one shared category picker and one shared currency picker.

## Track

React UI and design system.

## What Exists

Add, structured Edit, deductions, Settings and Statistics have native select fields. The date picker already sets the outline stroke and accent.

## What to Build

- Show approved outline icons beside category labels and flags beside currency codes, both in the options and for the selected value.
- Use these controls for all existing category and currency selections. Preserve choice order, filters, placeholders, disabled and invalid state and existing downstream values.
- Keep options accessible by keyboard and assistive technology. Support dismissal and maintain focus and mobile fit.
- Document the controls in the design system and update About to 2.1.0 with a two-sentence feature summary.

## Acceptance Criteria

- Focused tests observe RED and GREEN for icon rendering and selection, keyboard and dismissal behavior, fallback and control reuse, and the About metadata update.
- All 25 category icons and supported flags are present. Unknown labels/codes use neutral icons.
- The applicable integration tests and full check pass, and a narrow layout is verified where available.
- No backend, Sheet, auth or deployment changes are part of this step.

## References

- [Design system](../../docs/design-system.md)
- [React UI recipe](../../docs/methodology/react-ui.md)
- [Execution protocol](../../prompts/execution.md)
