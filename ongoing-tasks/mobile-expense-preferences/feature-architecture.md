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
Settings collects ordered category IDs, currency codes and the chosen mode. The preferred mode can include one fixed currency. The remembered mode uses the last confirmed Add currency. Phone eligibility follows the Settings design below.

### 3.2 Processing / Event Handling
Read and narrow stored values. Intersect favorites and defaults with the selected date’s configured options. Apply defaults at a fresh draft boundary, with a valid manual choice preserved for the current draft. The currency and draft rules below define when defaults apply.

### 3.3 Query / Serving
Settings shows the values stored on this phone. Add puts available favorites before the full catalog and applies the agreed currency policy. The supported date context and expense APIs remain the source of backend validation.

## 4. Data Stores Summary

| Store | Technology | Keys | Purpose |
| --- | --- | --- | --- |
| Expense preferences | Browser localStorage | expences-record.expense-preferences | Favorite IDs/codes, currency mode and optional default or last-used code |
| Appearance | Existing browser localStorage setting | Existing Appearance key | Light or Dark |
| Expenses | Existing Google Sheets workbook | Existing year, month and category cells | Expense values, formulas and comments |

## 5. Extension Points

The preference adapter separates storage from Settings and Add. Use the existing components and typed API client. A server-side Workbook setup UI is outside this feature.

## 6. Security & Isolation

- Follow [ADR 005](../../adr/005-mobile-local-preferences.md). Preferences are local to the app's browser storage on the phone.
- Treat stored values as untrusted. Validate their shape and use only preferences that match the configured catalog.
- Store only preference IDs, codes and mode. Session, credentials, amounts, formulas, and comments are outside this record.
- Existing backend authorization, CSRF, FX conversion and spreadsheet write policy continue to govern submissions.

## Settings design

Show Expense preferences below Appearance in the existing signed-in Settings screen on iPhone and iPod touch browsers and Home Screen apps, and Android phone browsers and installed apps. Identify phones from the browser's mobile user agent (iPhone/iPod or Android with Mobile) independently of window width. A desktop or tablet keeps its existing Appearance settings and Add behavior.

Use the shared radio, select and button controls. Use ordered lists for Favorite categories and Favorite currencies, with a picker and Add button for each list and labeled Move up, Move down and Remove buttons for each favorite. The selectors for new favorites and a fixed currency use the selected Add date's loaded catalog. Keep previously saved favorites visible and manageable when unavailable, with their ID or currency code and an unavailable status when there is no current label. Preserve the order of favorites and then list the other available choices in their existing order on Add. Settings keeps Back and Home behavior and the active Add or Edit screen. Changes take effect in memory immediately. If storage fails, show that changes are temporary. Reset clears this preference record only.

## Currency and draft rules

| Mode | Fresh Add entry |
| --- | --- |
| Remember last used (initial and reset mode) | Select the currency of the latest Add expense confirmed saved on this phone when available. Otherwise leave Currency blank. |
| Always start with | Select the chosen fixed currency when available. Otherwise leave Currency blank. |
| Ask each time | Leave Currency blank. |

The initial entry and the entry after a confirmed save are fresh. An untouched entry can use updated preferences once its date catalog is ready. Preserve a valid manual currency or the currency of an active draft through Settings, Back from review, and catalog refreshes. Amounts, comments and deductions survive Settings and Back. An unsupported selection is displayed as blank until supported again or explicitly replaced. An active amount stack never switches automatically to another currency. A date change evaluates available options for the new date, skips unavailable choices, and leaves the saved preference record intact. Keep the existing date-change rules for deductions.

Update the last-used currency only after an Add response confirms the expense was saved, including a confirmed expense with a failed or unknown comment. Record it in all modes so Remember last used stays current. Failed or unknown expense saves, Edit, and comment-only recovery leave it alone. A confirmed save starts the next entry under the selected policy and keeps its valid date/category. Currency selection changes only the input code already supported by the expense API. KZT into a KZT storage category continues to use a native term without an FX reference.

Use the existing browser localStorage pattern with a separate versioned record at expences-record.expense-preferences. Bound the serialized payload to 32 KiB, category favorites to 128 IDs and currency favorites to 128 codes. Category IDs and currency codes follow the current API syntax. Ignore invalid records safely and preserve syntactically valid IDs/codes when absent from the current catalog. Store the version, favorite IDs/codes, currency mode, optional fixed code and optional last-used code.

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
