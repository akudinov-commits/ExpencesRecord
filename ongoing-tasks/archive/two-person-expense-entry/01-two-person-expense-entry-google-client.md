# 01 — Two-person expense entry — Set up the new Google client

## Goal

Prepare the new OAuth client and validate the owner's Google Sheets consent path before any Production switch.

## Track

Infrastructure, public branding and operator setup.

## What Exists

- [Google setup](../../../docs/google-setup.md) records the current Personal client and existing callbacks. Personal mode is set at project level.
- [The operator flow](../../../apps/api/src/bootstrap/google-setup.ts) handles consent and storage for the workbook owner's server-side credentials.

## What to Build

- Follow ADR 011 and confirm the exact Google Cloud, callback and credential operations before applying them. Prepare an External project in the owner's existing account and one Production web OAuth client.
- Register the exact Production callback, https://expences-record.vercel.app/api/auth/callback. Confirm the applicable local and Preview callback registrations and environment separation. Record approved callback URLs by environment.
- Verify the Google publishing and consent requirements for the existing Sheets scopes. Use a controlled consent flow under the owner's account and validate the new credentials against the test workbook. Store credentials securely for the authorized environment.

- Prepare a public app homepage, Privacy Policy and Terms of Use for owner review. Use static pages on the existing app domain at /about.html, /privacy.html and /terms.html, with links reachable before sign-in. The homepage describes the app and why it uses Google data. Keep expense data behind the existing authentication and authorization.

### Callback and staging plan

| Use | Redirect URI | Client |
|---|---|---|
| Production sign-in | https://expences-record.vercel.app/api/auth/callback | New External web client |
| Local operator consent and identity capture | http://localhost:5173/api/auth/callback | New External client during the setup, subject to Google's callback requirements |
| Hosted Preview sign-in | https://expences-record-auth-preview.vercel.app/api/auth/callback | Existing Personal client, owner only |
| Day-to-day local development sign-in | http://localhost:5173/api/auth/callback | Existing Personal client, owner only |

Create the web client in the Google Cloud console and enable the Google Sheets API for its project. Confirm the audience and publishing status before receiving any long-lived Sheets grant. Keep the new registration and grants in isolated ignored staging configuration through test-workbook verification. The operator-only loopback flow uses identity scope for each person and requests Sheets scopes separately from the workbook owner. Remove the temporary loopback callback from the Production client if it is no longer needed after setup. Existing environment configuration provides the rollback path.

## Acceptance Criteria

- [ ] The approved project, web client and callbacks are verified in Google against the intended environments.
- [ ] The owner confirms the consent prompts, and the new grants refresh and resolve to the workbook owner's verified subject.
- [ ] Production rollout has a verified path for persistent Sheets access, with the active deployment's credentials still available for rollback.

- [ ] The draft branding pages and sign-in links work locally without requiring a Google session. The pages contain no private expense data. Capture owner review before publishing.

## References

- [ADR 011](../../../adr/011-two-person-expense-entry.md)
- [Google audience and publishing status](https://support.google.com/cloud/answer/15549945?hl=en)
- [Google Sheets permissions](https://developers.google.com/workspace/sheets/api/scopes)
