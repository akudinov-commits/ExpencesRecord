# ExpencesRecord design system

Apple-inspired grouped surfaces, native controls and system typography use a teal accent. The generic layer is `apps/web/src/ui`; it imports neither features nor API/auth/backend policy. No UI library or proprietary Apple font/icon assets were added.

`tokens.css` defines semantic surface/ink/accent/warning/error colors, type sizes, spacing, focus and touch sizing. Explicit `data-theme="light"` or `"dark"` selects appearance; the Options feature owns that setting, never the primitives. `u-date` and `u-date--past` provide visual treatments; callers supply the full Today/Past date/weekday label. The monthly total uses small normal-weight `u-help` text, with month and currency.

Use Button for explicit actions (default type button; set type submit for forms). Loading disables dispatch and exposes aria-busy. IconButton requires a label and hides its decorative child from assistive technology. Button variants are primary, secondary and quiet.

Field connects its label/help/error to a control via its render callback. Pass the provided properties to TextInput, Select or TextArea. Inputs retain native keyboard and focus semantics. RadioGroup uses a named fieldset and native radios; callers own the selected value. Card only groups presentation. Notice uses an alert for errors; Status announces changes politely. Never put expense, storage or transport decisions in these components.

Run `npm run dev:web` and open `/design-system.html` for the synthetic local gallery. It is an additional Vite development entry, excluded from the production build's index entry. No production gallery route is registered. The later expense screen composes these primitives; preferences and PWA release remain separate features.

Verify native tab/arrow navigation, 44px or larger action targets, visible focus, labels/help/errors and long/multiline content. Pure visual tokens require visual/contrast review; interaction changes require failing-first tests. Gallery and component tests live in `apps/web/test/ui`.

Actual compositions are in `apps/web/src/features/expenses`: draft/calendar/decimal helpers, registration view-state orchestration, entry/review and independent comment recovery. Options stores only appearance; the same-origin client owns HTTP/DTO mechanics. Later expenses retain earlier pending comment recovery contexts in memory; no comment action re-adds amounts. Local browser QA uses isolated synthetic clients, distinct from real Google/hosted validation.

The expense entry date composes Field/TextInput as one full-width native Date control. The formatted weekday and Today/Past value is the visible surface and accessible description; its native input is the only focusable picker. The wrapper shows focus and disabled states. There is no separate Change date button/editor toggle.

RecordedExpenseNote is an expense-feature composition, not a generic UI primitive: small secondary text and a native disclosure display the owner context amount and safe plain-text formula before the monthly note. Its summary retains a 44px touch target and visible keyboard focus; long formulas wrap in both themes.

### Dismissible feedback

Notice, Status and field validation show a small close icon with a 44 px touch target and the accessible name “Dismiss message”. Message text wraps beside the control; alert and status announcements contain the message rather than its action. Dismissal hides only that occurrence and does not change busy state, validation, review requirements or recovery actions. Repeated events provide a fresh occurrence. Field errors retain `aria-invalid` after dismissal and remove the hidden error from `aria-describedby`. Focus returns to a nearby control or heading; field errors return focus to their input. The gallery demonstrates information, warning, error, success, status and validation in both themes.

### Floating save feedback

A valid Add submission shows a fixed 52 px circle with a thin 28 px accent ring while the app checks the entry, pauses for any required review and spins during the write. Edit shows the same indicator only during Save changes. A confirmed save shows a check for 500 ms. This live status has no dimming layer, close control or pointer handling. Reduced motion keeps the ring still. Partial, uncertain and failed outcomes keep their dismissible notices and recovery actions.

### Expense date field

Use `ExpenseDateField` for the native expense date selector and its adjacent icon-only Today shortcut. The date retains the native picker and weekday label; the labeled shortcut uses the current local day when activated. Both controls follow the owning save lock.

### Amount input

`AmountInput` reuses `TextInput` and its field semantics with a decimal keyboard. It groups integer digits with spaces while preserving the typed decimal separator and precision. Its change handler receives ungrouped text, including when pasted grouping spaces are nonbreaking. Use it for expense amounts; formula inputs retain their existing controls.

### Category and currency pickers

`CategoryPicker` and `CurrencyPicker` present the supplied options in order with decorative local icons beside both the selected label and each option. They retain the Field label, error and disabled properties; callers own values and filtering. Keyboard users can open the list, move the active option with arrows, Home/End or typing, select with Enter or Space, commit on Tab, and dismiss with Escape; outside pointer input dismisses the list. Unknown category IDs use a tag outline and unknown currencies use a globe. Icons never replace readable labels or ISO codes. The development gallery contains synthetic picker examples.

### Checkbox dropdown and Month view grid

`CheckboxDropdown` is a controlled reusable multiple-choice component. Supply stable IDs, readable labels, optional decorative icons, selected IDs and an update handler. Native checkboxes retain keyboard access and 44 px touch rows. The trigger shows the count of available selected options; Escape, outside interaction or disabling dismisses the panel. The expense overview uses shared `CategoryIcon` artwork and its existing favorite ID order.

`ExpenseOverviewGrid` presents mapped calendar rows and selected category columns in a two-axis scroll region. The date column, icon/label/currency header, existing monthly totals footer and both left corners stay visible during scrolling. Empty, unavailable and numeric zero remain distinct; amounts use the shared two-decimal formatter. Saturday and Sunday dates use warm text on the regular surface. Today retains its existing highlight. A stationary double-tap anywhere in a mapped cell opens one modal containing the amount and any comments. Its compact explicit Add action is available only for eligible cells; initial focus rests on the title, and Close and Escape restore focus. The checkbox dropdown applies changes immediately and has a persistent Apply footer to close the list. A passive corner triangle indicates comments, and keyboard or assistive activation opens the same details. An unavailable comment read shows a dismissible notice without hiding amounts. The synthetic gallery demonstrates Month view, including the checkbox dropdown and frozen totals. The full-shell synthetic mode uses the actual signed-in shell layout with fake clients. Month view uses the remaining dynamic viewport height after its controls so the footer stays visible at phone heights.
