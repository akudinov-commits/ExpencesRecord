# Mobile expense preferences — Architecture overview

## 1. Pipeline / Integration

Settings manages preferences on the phone. Add uses the allowed category and currency lists for its selected date. The existing backend still validates and saves the expense.

```mermaid
flowchart LR
    S["Settings"] --> P["Device preferences"]
    P --> A["Add expense"]
    C["Existing date context"] --> A
    A --> E["Existing preview and save"]
    E --> G["Google Sheets"]
```

| Stage | What happens | Where |
| --- | --- | --- |
| Configure | Set favorites or a currency mode | Existing signed-in Settings |
| Restore | Read and validate preferences for this app on this phone | Browser storage adapter |
| Apply | Order available choices and seed a fresh Add draft | Expense presentation and draft lifecycle |
| Save | Validate and save using the existing contracts | Backend and Google Sheets |

## 2. Component Diagram

```mermaid
flowchart TB
    S["Existing Settings shell"] --> U["Preference controls"]
    U --> P["Frontend preferences adapter"]
    P --> L["Phone website storage"]
    P --> D["Existing Add draft"]
    D --> C["Existing frontend API client"]
    C --> A["Existing protected API"]
```

The frontend controls and preference adapter are feature work. Settings navigation, the API client and the protected backend are existing boundaries.

## 3. Data Flow

### 3.1 Inbound / Ingestion
Settings collects ordered category IDs, currency codes and the chosen mode. The preferred mode can include one fixed currency. The remembered mode uses the last confirmed Add currency. Step 01 settles eligibility on phone browsers and the installed app.

### 3.2 Processing / Event Handling
Read and narrow stored values. Intersect favorites and defaults with the selected date’s configured options. Apply defaults at a fresh draft boundary, with a valid manual choice preserved for the current draft. Step 02 settles the initial mode and exact save/reset edge cases.

### 3.3 Query / Serving
Settings shows the values stored on this phone. Add puts available favorites before the full catalog and applies the agreed currency policy. The supported date context and expense APIs remain the source of backend validation.

## 4. Data Stores Summary

| Store | Technology | Keys | Purpose |
| --- | --- | --- | --- |
| Expense preferences | Browser localStorage | Dedicated versioned preference record to be settled before implementation | Favorite IDs/codes, currency mode and optional default or last-used code |
| Appearance | Existing browser localStorage setting | Existing Appearance key | Light or Dark |
| Expenses | Existing Google Sheets workbook | Existing year, month and category cells | Expense values, formulas and comments |

## 5. Extension Points

The preference adapter separates storage from Settings and Add. Use the existing components and typed API client. A server-side Workbook setup UI is outside this feature.

## 6. Security & Isolation

- Follow [ADR 005](../../adr/005-mobile-local-preferences.md). Preferences are local to the app's browser storage on the phone.
- Treat stored values as untrusted. Validate their shape and use only preferences that match the configured catalog.
- Store only preference IDs, codes and mode. Session, credentials, amounts, formulas, and comments are outside this record.
- Existing backend authorization, CSRF, FX conversion and spreadsheet write policy continue to govern submissions.

## README deployment diagram draft

The diagram belongs in the root README during step 05, after verifying it against the workflow and operator guide.

```mermaid
flowchart LR
    F["Feature branch"] --> FC["GitHub checks"] --> P["Vercel Preview"]
    P --> T["Test workbook"]
    P -. "Review and approve merge" .-> M["main"]
    M --> MC["GitHub checks"] --> R["Approved Production deploy"]
    R --> V["Vercel Production"] --> G["Real expense workbook"]
```
