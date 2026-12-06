# 02 — Two-person expense entry — Allow exactly two accounts

## Goal

Authorize the household pair independently of the backend's ability to reach the workbook under the owner's account.

## Track

Backend authentication, configuration and application authorization.

## What Exists

- [Auth configuration](../../../apps/api/src/bootstrap/auth-config.ts) and [AuthService](../../../apps/api/src/application/auth.ts) currently use a single allowed subject.
- [Expense context](../../../apps/api/src/application/expense-context.ts) uses that same identifier for app access and the Sheets credential check. Add, Edit and statistics also have single-owner checks.

## What to Build

- Verify and configure the two stable Google subjects through a private operator process. Apply the allowed set to login, session validation and the protected application operations in scope.
- Keep a distinct, verified workbook-owner subject for Sheets credentials and operator consent. Both app users use their own sessions. Sheets tokens remain in the backend.

## Acceptance Criteria

- [ ] Focused tests prove that only the two allowed subjects can sign in, use sessions and access the protected household features.
- [ ] Tests exercise invalid, missing and disallowed identity/configuration cases and retain existing Origin, CSRF and session checks.
- [ ] Tests prove that either authorized app account reaches Sheets only through the verified owner credential and that a mismatched Sheets credential is rejected.
- [ ] Record focused RED, GREEN and post-refactor results before closing the step.

## References

- [Step 01](./01-two-person-expense-entry-google-client.md)
- [Auth ADR](../../../adr/003-google-authentication-and-access.md)
- [Execution protocol](../../../prompts/execution.md)
