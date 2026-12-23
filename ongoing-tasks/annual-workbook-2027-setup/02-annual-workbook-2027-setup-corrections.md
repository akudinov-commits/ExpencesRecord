# 02 — Annual workbook 2027 setup — Correct formula and sum inconsistencies

## Goal
Repair confirmed defects affecting calculation and statistics in the new 2027 workbook while preserving the owner's existing layout and data.

## Track
Controlled spreadsheet correction.

## What Exists
- Step 01 findings, precise proposed formula changes, validated current 2027 layout and existing Google owner access.

## What to Build
- Agree exact cells and proposed repairs from step 01, including wrong sum spans, omitted categories, off-by-one/date-row ranges, broken deleted-month references, invalid CHF conversion formulas and copied year references where found.
- Capture private before-state of affected formulas/values, then apply approved corrections only to verified 2027 cells using current-state checks. Preserve manual expenses, comments, formatting, category/FX structure and 2026 workbook.
- Re-read every changed formula and its calculated dependent totals. Document unchanged definitions, approved exceptions, exact changes and any unresolved issue. If copied expense values/comments need clearing or structure changes are necessary, obtain separate agreement before such operations.

## Acceptance Criteria
- [ ] Every applied correction corresponds to a confirmed finding and owner-reviewed proposed cell-level change.
- [ ] Formula syntax, referenced ranges and recalculated values verified after correction; no unrelated data/format/structure/2026 changes.
- [ ] No unresolved material formula or sum defect remains before independent reconciliation; any ambiguity is documented and resolved with owner.

## References
- [Step 01](01-annual-workbook-2027-setup-audit.md)
- [Architecture](feature-architecture.md)

## Owner-approved Lessons follow-up

After the real all-category test exposed the 37 KZT inherited exclusion, the owner explicitly chose to include Lessons in both daily and month/year expense totals. Jan A34 becomes `=SUM(A2:A32)`, B34 becomes `=SUM(D34:AD34)-G34`, and J57 becomes `=P34+E34` so the existing School chart group includes Lessons. The existing annual School lookup and CHF source formulas propagate the change. The daily A formulas already include Lessons and exclude refundable Utilities. The monthly and annual charts retain their existing source ranges. Verify the three formulas against the restored baseline and conduct a targeted temporary Lessons/School/Utilities test through the registration backend, independently reconcile and remove the test inputs. No changes to 2026 data or formulas.
