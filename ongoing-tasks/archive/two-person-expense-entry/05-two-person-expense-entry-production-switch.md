# 05 — Two-person expense entry — Switch Production and verify both phones

## Goal

Move the existing app address to the approved two-account configuration and verify it with both people.

## Track

Production release and operator verification.

## What Exists

- The current app and workbook are live. [The runbook](../../../docs/production-and-iphone.md) describes the existing Production delivery and verification process.

## What to Build

- Confirm release approval. Prepare the Production-only settings for the new client, allowed pair and owner grant alongside a documented rollback to the last working owner-only setup.
- Deploy the checked release and activate the new credentials on the existing app address. Ask each person to complete a real Google sign-in on their phone.
- Verify access to the expected shared workbook with read-only Production checks. Record the release evidence and retain rollback until both sign-ins and workbook reads are verified.

## Acceptance Criteria

- [ ] The exact live deployment and callback are verified, both people confirm sign-in and the backend reads the intended workbook with the owner's grant.
- [ ] The app rejects unauthorized access, and Production and Preview still target their intended workbooks.
- [ ] The release record identifies the rollback path and distinguishes automated checks, real phone sign-ins and test-only writes.

## References

- [Step 04](./04-two-person-expense-entry-verify-test-workbook.md)
- [Production and iPhone runbook](../../../docs/production-and-iphone.md)
- [ADR 011](../../../adr/011-two-person-expense-entry.md)
