# Statistics in CHF — Architecture

## Pipeline

Statistics screen → existing protected Statistics endpoint → existing application query → existing read-only SheetReader. Keep the existing authorization, range bounds and server-only configuration.

## Sources and data flow

- Add an optional month binding, monthlyChfTotalCell, in the existing Statistics mapping. The 2026 source is E37 on every month tab. Use the already mapped month tab.
- Add optional annualChfTotals using the existing annual sheet title. Bind total to K17, core to K16 and ticketsAndHotels to L16 in the 2026 Totals tab.
- Return only calculated numbers as an optional chf object in the Over time payload. Preserve finite values including zero, represent configured missing values as null and omit the object when unconfigured. Keep the category payload and all chart points in the base currency. No rate calculations, totals derived in the app, or workbook addresses in the response.
- The annual headline uses the annual workbook rate. The monthly CHF total uses the selected month's workbook rate. The month source excludes the adjustment included in the KZT monthly source. Add short explanatory copy that uses the relevant distinction.
- Display CHF as a secondary amount below the existing base-currency headline. When annual breakdown values are present, show compact labeled lines for core spending and tickets and hotels. Years and months with no bindings keep the existing screen.

## Verification boundary

Use synthetic tests through the existing configuration, application, protected route and UI entry points as applicable. Keep test data independent of the production workbook. Preview and Production configuration remain private and environment-specific.
