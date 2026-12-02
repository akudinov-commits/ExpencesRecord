# 010 — Read existing expense statistics from annual workbooks

## Status

Accepted — 2026-11-30.

## Context

Statistics needs daily, monthly and annual spending views. Google Sheets already owns these calculations. Different workbook cells have different inclusion rules, and the annual summary's adjusted total subtracts a separate series.

## Decision

Use the same configured monthly total cell in the monthly header and annual chart. Read a separate annual total cell that corresponds to this monthly definition. For 2026 use each monthly tab's `B38`, with `Totals!E17` as the annual total. Use the month sheet's calculated daily series for the daily chart. Document the potential difference between the daily bars and monthly total in the UI.

Use the existing allowed-owner and read-only Sheets infrastructure. Add one protected, no-store Statistics query and optional validated server configuration tied to existing workbook years and date mappings. Expose finite calculated amounts and availability. An absent value remains a gap. A numeric zero remains zero.

The owner also approved a category breakdown based on the workbook's existing pie chart sources. Use verified label and value ranges for each configured month and year. Accept optional `view=category` on the protected Statistics query, preserve the time-mode contract, and return existing category figures in source order. The application remains read-only and Sheets retains ownership of the calculations.

### Annual category equivalents in CHF

The owner approved displaying annual categories in CHF while keeping the workbook untouched. The application reads the existing annual rate from the summary tab (Totals!J2 in the real 2026 workbook) and divides each annual category total by that rate for display. Google Sheets supplies the category totals and the FX rate. Chart proportions and sorting still use the original series. The rate and its cell binding stay private.

## Consequences

The workbook retains authority over FX and period totals. Both views use the same monthly source, and adding a new year requires verifying and mapping its existing total cells. The application can identify an unavailable monthly total directly even when the workbook's summary links would substitute zero. See the [feature architecture](../ongoing-tasks/archive/expense-statistics/feature-architecture.md) for the wire contract and screen proposal.
