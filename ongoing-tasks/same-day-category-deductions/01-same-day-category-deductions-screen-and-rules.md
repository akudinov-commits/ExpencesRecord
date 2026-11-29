# 01 — Same-day category deductions — Screen and rules

## Goal
Detail the approved optional-link interaction using the existing Apple-inspired Add/Edit design, including the referenced category's visible current amount.

## Track
Frontend/product design; Sol owns decisions. No implementation in this step.

## What Exists
- Add with category/date, stacked amounts, currency, comment, recorded-data note, review and normal single-amount fast path.
- Edit with fixed date/category, recognized amount rows, exact custom formula editing and deliberate review.
- Reusable controls, light/dark themes, Home/Settings and guarded draft/recovery navigation.

## What to Build
- Concrete screen proposal for an optional Deduct category control and compact current amount/currency note, without a new page or automatic category opening.
- Define blank, recorded zero, nonzero, loading, error and stale-selection appearances and accessible labels.
- Define existing-link display, preservation during Add and deliberate add/change/remove through Edit; distinguish custom formulas that cannot safely expose a managed selector.
- Specify the whole-day live-link explanation and review of link changes; settle any genuinely new interaction choices without repeating already-approved scope questions.

## Acceptance Criteria
- [x] Reviewed proposal shows the selected deduction category's amount/currency on Add/Edit before submission, including existing nonzero and legitimate zero data.
- [x] Empty/unavailable/loading states are distinct; selecting another date/category cannot display a stale amount as current.
- [x] One same-day category is selectable, the primary category is excluded, and no automatic navigation or second-category write is implied.
- [x] Existing deductions remain visible; Add does not silently remove or duplicate them; Edit link changes preserve amount/comment drafts.
- [x] New/changed/removed links require review with Back; unchanged no-link Add, custom editing and unknown-outcome recovery retain their existing rules.
- [x] Design/content review records approved details and remaining contract questions before step 02; no behavior implementation/TDD is claimed.

## References
- [Feature checklist](../same-day-category-deductions-checklist.md)
- [Architecture](feature-architecture.md)
- [React recipe](../../docs/methodology/react-ui.md)
- [Existing Edit design](../expense-cell-edit/feature-architecture.md)
- [Execution protocol](../../prompts/execution.md)
