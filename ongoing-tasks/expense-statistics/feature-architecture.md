# Expense Statistics — Architecture Overview

The 2026 workbook sources are verified. The owner approved the screen and read contract in step 02.

## 1. Pipeline / Integration

A signed-in owner opens Statistics from the existing app menu. The React view requests the selected month or year over the existing API. The backend resolves the configured annual workbook and reads its calculated totals. The UI formats the returned amounts in the workbook's reporting currency.

| View | Total | Bars |
| --- | --- | --- |
| Selected month, initially the current month on the phone | Workbook monthly total | Daily totals identified by date |
| Year total | Workbook annual total | Monthly totals identified by month |

## 2. Component Diagram

```mermaid
flowchart LR
  nav["Signed-in navigation (existing)"] --> view["Statistics screen (planned)"]
  view --> api["Protected API (existing boundary)"]
  api --> useCase["Statistics read use case (planned)"]
  useCase --> config["Validated annual workbook mapping (existing boundary)"]
  useCase --> reader["Read-only SheetReader (existing port)"]
  reader --> sheets["Annual Google Sheets workbooks (existing)"]
```

## 3. Data Flow

### 3.1 Inbound

The UI sends a period selection through the typed API client. The HTTP layer validates the request and passes the verified principal and period to the application.

### 3.2 Processing

The application owns authorization, period selection, bounded layout resolution and interpretation of the returned values. Infrastructure reads through the existing Sheets adapter. Sheet-calculated amounts are authoritative. The monthly and annual totals come from their own verified cells. Chart points use the corresponding calculated daily or monthly totals. A missing source value stays unavailable.

### 3.3 Query / Serving

The screen receives the configured reporting currency, period, total availability and chart points needed for the selected view. The proposed route, response types and mapping fields are below.

## 4. Data Stores Summary

| Store | Technology | Scope | Purpose |
| --- | --- | --- | --- |
| Annual workbook | Google Sheets | Existing daily, monthly and annual totals | Source of displayed values |
| Annual workbook mapping | Private server configuration | Year and verified layout references | Route reads to the correct workbook and ranges |

## 5. Extension Points

Add a year through the validated annual workbook configuration once its layout and reporting currency are verified. An owner-created 2027 workbook follows the same process.

## 6. Security & Isolation

- Reuse existing owner authentication and application authorization. Keep access protected by default.
- Resolve only server-configured ranges. Return only the period, amounts and display metadata required by the UI.
- Keep Sheets credentials, workbook identifiers and raw provider responses server-side. Exclude financial payloads from logs.
- Use reads for Statistics and retain the existing workbook's structure, formulas and formatting.
- Use the isolated App Testing workbook for Preview. Use reads to verify real totals in Production.

## 7. Verified 2026 workbook sources

| Display | Existing source | Read rule |
| --- | --- | --- |
| Day bar | Column A on the selected month tab, matched to the date in column B | Use the configured true-month date rows. The monthly templates begin at row 2. |
| Month total and corresponding Year chart bar | `B38` on each of the Jan–Dec month tabs | Read the same cell in both views. Its value matched all twelve linked monthly totals in `Totals!E3:E14`. |
| Year total | `Totals!E17` | Use the existing annual cell that sums the twelve monthly E values. The adjacent net figure in `Totals!E16` subtracts a separate series. |
| Reporting currency | The verified annual workbook's KZT expense mapping | Reuse each configured workbook's base currency after verifying its totals use that currency. |

The read-only check found 365 unique calendar dates and a numeric daily formula result for each. February has three next-month spillover rows and April, June, September and November have one each within the 31-row template. December has 31 numeric formula zeroes while all corresponding category inputs are blank. Year summary links include a zero fallback. A configured month's own total is a stronger source for the monthly bar because a blank or erroneous monthly source can remain unavailable.

The two other monthly calculations differ: `A34` uses the daily totals with Utilities and lessons excluded, while `B34` sums the category aggregates with lessons excluded. The annual summary's monthly feed is `B38`, which currently matches `A34` across all twelve months because the adjustment input is blank or zero. It differs from `B34` in nine months. The app will use the annual summary's monthly definition in both views and show a quiet note in Month view that the monthly formula can differ from the sum of the daily bars.

## 8. iPhone screen proposal

The signed-in ⋯ menu lists **Settings**, **Statistics** with a small bar icon, and the existing separated **Sign out** action. **Home** remains visible. Opening Statistics leaves the expense draft in place. A **Back** action returns to the previous screen and **Home** returns to expense entry using the existing navigation behavior. The navigation continues to respect mutation locks.

The current month and year come from the phone when the screen opens. The **Period** picker contains January through December and **Year total**. Show the **Year** picker when more than one workbook is configured or the current year is unavailable and an alternative is configured.

```text
Home              ExpencesRecord   ⋯
‹ Back
Statistics

Period    [ November           ▾ ]
Year      [ 2026               ▾ ]

Month total
42,800.00 KZT

Spending by day
       ▆              █       ▃
  ▂ ▅  █     ▂ ▅      █   ▅   █
  1      7     14      21      30
       ‹   21 Nov · 6,250.00 KZT   ›

         Select “Year total” for:

Year total
486,250.00 KZT

Spending by month
        ▆  ▅           █   ▆
     ▄  █  █   ▂    ▅  █   █
     Jan       Apr     Jul       Dec
       ‹   Jul · 61,200.00 KZT   ›
```

Values in the mockup are synthetic. Reuse the existing grouped surfaces, system typography, teal accent, period controls and light/dark tokens. At 320 px, the chart fits the screen and only representative axis labels are shown. Every bar can be tapped. Full-size previous/next controls and a labeled value readout provide keyboard and accessible touch access to all points. A numeric zero sits on the baseline. Missing or errored cells leave a gap. Use a signed scale if the workbook reports negative values.

Reserve the total area while loading. Replace stale results when switching periods, and prevent earlier responses from replacing the latest selection. Use the shared dismissible notices for messages and give a failed read an explicit retry action. If a period has no configured data, keep the period picker usable and show “No totals available”. The screen holds its data in memory for the current session.

## 9. Approved protected read contract

- **Transport** — `GET /api/expense-statistics?year=2026&period=11`. Require exactly one four-digit `year` and one `period` in `01`–`12` or `year`. Reuse signed-in owner verification and application-side owner authorization. Apply `Cache-Control: no-store` and `Referrer-Policy: no-referrer` on success and failure. Use the existing generic auth and service error conventions.
- **Response** — Return `availableYears`, `year`, `period`, and `data`. A configured period has `data: { currency, total, points }`. Each point carries `key` as an ISO date or year-month and `amount` as a finite number or `null`. A total or point is `null` when its selected source is unavailable. An unconfigured year or month returns `data: null` and the available years so the owner can pick another period.
- **Private configuration** — Add optional, validated `EXPENSE_STATISTICS_JSON` keyed by existing workbook years. Each available month binds a daily total column and monthly total cell on its existing mapped tab. Each reporting year binds one annual summary tab and cell. Reuse the existing workbook identifier, base currency, month tab, date encoding and true-month date bounds. Unconfigured or invalid Statistics settings affect Statistics only.
- **Month reads** — Use the existing read-only credentials and `SheetReader`. Read the bounded daily amount/date region and the single configured monthly total. Match actual calendar dates and guard against misaligned or duplicate rows. Whole-cell errors and absent, blank or nonnumeric amounts are unavailable. Returned numeric zeroes are available.
- **Year reads** — Read the configured monthly total cells directly and the annual total cell separately. Bound reads to the 12 configured months and one annual reference, and limit concurrent Google calls. Keep missing months as gaps across the 12 month positions. Chart selection uses the response already on screen.
- **Layer boundaries** — The controller owns HTTP shape, the verified principal and result/error mapping. The application owns permitted ranges, date alignment and availability. Infrastructure reuses the read-only adapter. The React client uses the same-origin session and displays sheet values, with no app-side expense aggregation or FX. Use the existing libraries and avoid persisted financial snapshots.
- **Verification** — Start configuration, application, HTTP, security and UI interactions with observed failing tests. Use synthetic datasets to cover both chart views, missing and zero values, wrong users, unexpected query fields, and different workbook years. Verify the isolated workbook's compatible existing cells before Preview and retain its distinct environment mapping.

## 10. Approved category breakdown

The owner approved a second view on Statistics based on the existing Google Sheets pie charts. Add a **View** picker with **Over time** and **By category**. Keep the selected year and period when switching. Over time stays the default. By category shows a flat pie and a readable category list with the exact amount from the workbook. Keep zeroes and any negative values visible as amounts in the list. Pie slices represent the positive values. If no values are positive, show the empty state and retain any available category amounts.

Read-only chart discovery verified the existing sources. Keep the chart’s curated set of labels, including its treatment of unused rows, rather than relying on the categories shown in the Add form.

| Period | Chart labels | Calculated values |
| --- | --- | --- |
| Month | Selected 2026 month tab, `I39:I59` | Same tab, `J39:J59` |
| Year total | `Totals!A21:A40` | `Totals!O21:O40` |

All twelve 2026 tabs use the same monthly chart layout. Representative January, November and December charts have 20 populated labels. Their calculated ranges reference the worksheet's category totals. The annual chart has 20 populated labels and existing calculated annual category values, linked to the monthly category series. December’s category values currently evaluate to zero. Retain these source values as calculated by Sheets. Category amounts and existing time-view headline totals have distinct source definitions.

Contract extension. allow `view=category` on the existing protected Statistics query. Preserve the existing query and payload when `view` is omitted. In category mode, return only the selected period, available years, currency, and ordered category amounts or availability. Add optional, validated private category bindings for the two paired ranges per period to the annual Statistics configuration. Read only the configured ranges and reuse standard owner access, no-store responses and existing workbook isolation. The chart may scale slices visually from existing amounts. The app needs no spending calculations, new package, credential or worksheet changes.

Implement and verify the category breakdown in step 05 before Preview. Verify both periods, selector switching and the missing/zero cases with synthetic data before publishing. Keep the already verified time view and existing Preview/Production approval gates.

### Category query and mapping

- Category mode requests `GET /api/expense-statistics?year=2026&period=11&view=category`. The `period=year` value selects the annual category chart. Omitting `view` keeps the existing time-mode request and payload. This endpoint accepts one occurrence of each named parameter and rejects unknown view values and extra fields.
- The category mode response has `{availableYears, year, period, data}`. Configured data has `{currency, categories: [{label, amount}]}`. Use finite spreadsheet-calculated numbers or `null` as the amount. Omit an unlabelled unused row. A period without a category mapping or available sources returns `data: null`.
- Extend the optional private Statistics year configuration with `annualCategories: {labels, amounts}` on the same tab as its existing annual total. A month can have `categories: {labels, amounts}` on its existing month tab. Both fields are optional. Each binding uses two bounded, equal-length ranges along a single row or column. Production uses the verified vertical pie chart ranges. The separate App Testing workbook has paired horizontal month headers and aggregates at D1:AD1 and D34:AD34, and a vertical annual category table. Reuse the existing mapped year, tabs and reporting currency.
- Use the existing owner authorization and read credential. Read only the configured source columns. Keep labels, amounts and errors out of logs and preserve the thin transport layer.
- The category UI shows the pie and exact amounts without a time-view headline in that mode. Preserve the order in which the workbook defines the chart categories. Show the positive share as slice geometry. A zero or signed adjustment remains visible in the list and a missing amount is labeled unavailable.
