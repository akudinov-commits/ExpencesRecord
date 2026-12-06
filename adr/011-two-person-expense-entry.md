# 011 — Two-person expense entry

## Status

Accepted — 2026-12-05. The owner agreed the behavior and authorized implementation of this feature. Provider consent and activation are tracked separately.

## Context

[ADR 003](003-google-authentication-and-access.md) assumes one authorized app identity and a separate delegated Sheets grant from the same person. Its Personal OAuth project cannot be converted to External. The owner and his wife will use the same household workbook from separate sessions. [ADR 007](007-expense-preview-and-write-limits.md) and [ADR 008](008-expense-cell-edit.md) already use fresh-state checks for Add and Edit.

## Decision

- Use a new External Google project and a single new Production web OAuth client for both users' sign-in and the workbook owner's distinct Sheets grant. Authorize exactly two verified Google subjects in the application and validate the Sheets credential against the owner independently. Keep the existing security controls and environment isolation.
- On conflict, show the freshly read formula or value and calculated amount, retain the draft, and require a fresh review before writing. Add appends to the newly reviewed formula after a further check. Edit supports reapplying the draft to the newly reviewed cell. Repeated changes require repeated review.
- Keep the final-read model and the existing treatment of an unknown write outcome. The owner declined a shared lock and database for this two-person workflow.

## Consequences

- The owner authorizes Sheets access through the new client. The wife signs in with her existing Google account and can use the authorized app flows. Google API writes still use the owner's credential, so spreadsheet history alone cannot attribute an entry to either person.
- Edits from another app session or direct edits made before the final read are detectable. Two writes that both pass their checks before either update lands can still overwrite one another.
- The rollout must confirm exact callbacks, owner grant behavior, rejected access for an unlisted identity, and a rollback path. At rollout, this decision replaces the single-app-user assumption in ADR 003 for household Production and extends the review behavior in ADRs 007 and 008.

See the [feature checklist](../ongoing-tasks/archive/two-person-expense-entry-checklist.md) and [Google's audience rules](https://support.google.com/cloud/answer/15549945?hl=en).
