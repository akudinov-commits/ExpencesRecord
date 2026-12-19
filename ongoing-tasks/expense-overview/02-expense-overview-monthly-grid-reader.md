# 02 — Expense overview — Protected monthly grid reader

## Goal
Read existing calculated daily expense/category values and existing monthly category totals for a configured month through one bounded application use case.

## Track
Backend and typed API contract.

## What Exists
- `apps/api/src/application/expense-context.ts`, `expense-entry-context.ts`, `expense-statistics.ts`, `ports/workbook.ts`.
- `apps/api/src/infrastructure/sheet-reader.ts`, existing owner read grant, protected route/controller/composition patterns and explicit year/month mappings.
- `apps/web/src/api/expenses.ts` and `statistics.ts` for typed client and validation patterns.

## What to Build
- Implement the approved overview read use case and minimal typed query/result, protected controller/route wiring and frontend client. Validate query and allowed household subject; validate owner read grant independently.
- Reuse bounded monthly rectangle, actual date decoding and header validation; associate stable category IDs and date rows with existing calculated cell values. Use one bounded monthly grid read including configured monthly total cells when possible, with at most one supplemental bounded totals rectangle if required. Preserve daily storage currency and the monthly total binding currency.
- Return distinguishable empty, numeric zero, negative and unavailable observations, plus existing monthly category totals where configured and available. Report unsupported/malformed dates, mappings or upstream failure truthfully; no formula execution or financial recalculation.
- Use focused RED/GREEN/refactor tests at application, HTTP and typed client boundaries.

## Acceptance Criteria
- [ ] Authorized month correctly routes to the configured workbook and actual date rows, including supported past and later configured years, and validates headers/date mapping.
- [ ] Bounded monthly grid/total retrieval is tested (no per-day or per-category request loop), and empty, zero, negative, native currency and error cases are distinguishable.
- [ ] Unauthenticated/unlisted sessions, bad queries, wrong credential owner and unconfigured/invalid mappings fail safely.
- [ ] Response is no-store and exposes only approved catalog, grid values and existing monthly totals; no workbook coordinates, formulas, comments or credentials.
- [ ] Tests prove read-only operation and TDD chronology; no production or test sheet writes.

## References
- [Step 01](01-expense-overview-design-and-read-contract.md)
- [Node service recipe](../../docs/methodology/node-service.md)
- [ADR 002](../../adr/002-sheets-authority-and-year-routing.md)
- [ADR 003](../../adr/003-google-authentication-and-access.md)
- [ADR 011](../../adr/011-two-person-expense-entry.md)
- [Execution](../../prompts/execution.md)
