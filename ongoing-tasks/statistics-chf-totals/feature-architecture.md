# Statistics in CHF — Architecture

## Pipeline

Statistics screen → existing protected Statistics endpoint → existing application query → existing read-only SheetReader. Keep the existing authorization, range bounds and server-only configuration.

## Sources and data flow

- Add an optional month binding, monthlyChfTotalCell, in the existing Statistics mapping. The 2026 source is E37 on every month tab. Use the already mapped month tab.
- Add optional annualChfTotals using the existing annual sheet title. Bind total to K17, core to K16 and ticketsAndHotels to L16 in the 2026 Totals tab.
- Return only calculated numbers as an optional chf object in the Over time payload. Preserve finite values including zero, represent configured missing values as null and omit the object when unconfigured. Over time chart points stay in the base currency. Headline CHF amounts are read directly. The annual category equivalents below use the existing workbook rate.
- The annual headline uses the annual workbook rate. The monthly CHF total uses the selected month's workbook rate. The month source excludes the adjustment included in the KZT monthly source. Add short explanatory copy that uses the relevant distinction.
- Display CHF as a secondary amount below the existing base-currency headline. When annual breakdown values are present, show compact labeled lines for core spending and tickets and hotels. Years and months with no bindings keep the existing screen.

## Annual categories in CHF

- The existing category query reads already calculated annual category totals. The optional annualCategoriesChfRateCell on the existing annual Statistics tab points to a positive finite number of base-currency units per CHF. Use Totals!J2 in the real 2026 workbook. The isolated Preview already has Totals!B48 as its synthetic rate.
- The application divides each category total by the rate for display. The separate tickets and hotels amount in the Over time summary represents a different spreadsheet total.
- The protected category response adds an optional chfAmount per annual category. Unusable or missing rates omit CHF. Preserve missing, zero and signed values. The raw rate and source cell stay private.
- By category → Year total offers KZT / CHF where available. KZT is the default for this workbook. The list uses the selected currency. Pie proportions and order use the original series. Spreadsheet cells, formatting and structure stay untouched.

## App icon

The approved receipt artwork ships as square same-origin PNGs. The manifest and Apple Home Screen link use the matching sizes, and the browser tab and sign-in screen reuse the same design.

## Verification boundary

Use synthetic tests through the existing configuration, application, protected route and UI entry points as applicable. Keep test data independent of the production workbook. Preview and Production configuration remain private and environment-specific.
