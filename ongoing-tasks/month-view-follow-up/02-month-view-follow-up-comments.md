# 02 — Month view follow-up — Comment read contract

## Goal
Expose existing native cell comments safely through the monthly query while preserving amounts on comment-read errors.

## Track
Backend and transport.

## What Exists
GetExpenseOverview, GoogleExpenseCommentReader, owner read-only Sheets credential, mapped day/category grid, typed overview client and tests.

## What to Build
- Use the existing reader boundary and injection; extend its optional read capability and delegate rectangle reads to the existing adapter.
- Reuse the comment-reader adapter for a bounded monthly rectangle, project mapped active comments and validate the minimal extended client DTO, keeping existing Edit reads intact.
- Fail soft on comments unavailable; preserve access policy and monthly amounts/totals.

## Acceptance Criteria
- [ ] Tests prove mapped anchors and visible text, comment-only cells, ignored deleted/resolved and irrelevant anchors, bounds, owner/wife access, anonymous denial, preserved Edit reader and no write calls.
- [ ] Tests prove failure fallback, response shape/size and no private provider metadata; no per-cell reads.

## References
- [Architecture](feature-architecture.md)
- [Expense cell Edit](../expense-cell-edit/feature-architecture.md)
