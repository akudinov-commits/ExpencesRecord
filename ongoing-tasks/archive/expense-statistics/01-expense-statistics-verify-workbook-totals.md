# 01 — Expense Statistics — Verify the totals in Google Sheets

## Goal

Identify which existing calculated cells supply daily, monthly and annual totals in the real 2026 workbook. Record how the workbook represents missing and future periods.

## Track

Discovery and source verification.

## What Exists

- Existing annual workbook routing and the application-owned `SheetReader` port.

## What to Build

- Inspect the annual workbook and representative monthly tabs using the existing read-only owner access. Verify the range layout and the source for each displayed total.
- Check how daily rows align to calendar dates, including shorter months, adjacent-month rows and empty days. Capture how the workbook represents actual zeroes, blanks and future periods.
- Verify what the annual summary includes and which currency it reports. If an intended total is missing or ambiguous, document the gap and bring it to the design review.
- Record layout and safe mapping guidance without publishing financial values or private workbook identifiers.

## Acceptance Criteria

- [ ] Read-only inspection identifies a verified source and meaning for each planned total, or records the gap to resolve in design.
- [ ] The notes distinguish date rows, genuine zero values, blanks and any special treatment of future periods.
- [ ] Discovery uses spreadsheet reads and records no real financial values, private identifiers or credentials in Git.

## References

- [Feature architecture](feature-architecture.md)
- [Annual workbook routing](../../../adr/002-sheets-authority-and-year-routing.md)
