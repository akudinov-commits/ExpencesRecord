# Annual workbook 2027 setup — Architecture overview

## 1. Pipeline and integration

```mermaid
flowchart LR
  A[2026 reference workbook] --> R[Read-only layout and formula audit]
  B[2027 workbook, January] --> R
  R --> C[Approved formula corrections]
  C --> V[Independent sum reconciliation]
  V --> F[Verified FX cell updates]
  F --> M[Annual workbook and statistics mapping]
  M --> U[Protected existing application use cases]
  U --> P[Checked Preview and Production]
```

| Stage | Responsibility | Where |
| --- | --- | --- |
| Audit | Inventory all surviving tabs, date/category and formula/rate/total bindings, charts and deleted-tab references; compare intended 2026 formulas | Existing owner read-only Google Sheets access; temporary private review evidence |
| Repair | Correct exact approved formula cells in copied 2027 workbook, preserving existing structure and data | Google Sheets under owner-authorized scoped writes |
| Reconcile | Independently verify authoritative values and definitions, with particular attention to statistics | Review evidence, source formulas and effective values |
| FX | Research actual rates at execution and validate rate direction, scale and resulting formulas | Existing configured 2027 rate cells |
| Application | Route dates to explicit year/month bindings; read and write through established layers and guards | Existing backend configuration, application and provider adapters |
| Verification | Exercise 2026/2027 and missing-month behavior in isolated test data and checked release | Existing GitHub/Vercel workflow |

## 2. Component diagram

```mermaid
flowchart TB
  FE[React Add, Edit, Month view, Statistics] --> API[Protected Fastify controllers]
  API --> APP[Application use cases and authorization]
  APP --> MAP[EXPENSE_WORKBOOKS_JSON]
  APP --> STATS[EXPENSE_STATISTICS_JSON]
  APP --> PORT[Existing SheetReader and ExpenseWriter ports]
  PORT --> INFRA[Existing Google adapters and owner grants]
  INFRA --> Y26[Expences 2026]
  INFRA --> Y27[Expences 2027: configured January]
```

Existing boundaries remain. The application resolves the selected date and category through validated year/month mappings and uses source-sheet calculated totals. Controllers retain transport and authorization handoff only. Infrastructure reads/writes the application-authorized ranges. Existing Preview/local Personal client and isolated testing workbook remain separate from Household Production and its real data.

## 3. Data flow

### 3.1 Audit and corrections
Inventory the complete 2027 copy read-only. Examine formulas/effective values, date rows, header/category and aggregate boundaries, deleted sheet references, named ranges and chart references where present. Inspect old 2026 source definitions to distinguish intentional totals (inclusions, exclusions, transfers/refunds, different currency denominations and CHF conventions) from erroneous differences. Report exact new-workbook tab/cell addresses, original formula, expected semantics, observed vs expected values where safe, severity and proposed correction. Preserve the 2026 workbook. Agree precise corrections before applying them to 2027; compare before/after and perform independent read-back. Do not erase copied entries or comments without agreement.

### 3.2 Statistics reconciliation and FX
Build an independent reconciliation using the actual day/category ranges and effective values, matching each total's documented inclusion and currency rules. Compare daily totals, all monthly category totals, monthly grand total(s), annual category and year-to-date totals, and CHF sources used by app statistics. Identify any differences with exact provenance; do not assume differently defined totals should equal each other. Verify zero, blank, missing period and error semantics. Annual figures for January-only 2027 reflect January as configured and correctly handle absent months. Check CHF monthly conversion and annual CHF/category conversion conventions separately. Research current rate sources and dates at execution, verify base/quote direction and any multiply/divide/scaling convention, then update only intended rate cells and repeat reconciliation. Only the separately owner-authorized temporary January test in section 7 may use the real workbook.

### 3.3 Application configuration and serving
Extend existing private `EXPENSE_WORKBOOKS_JSON` and `EXPENSE_STATISTICS_JSON` to include validated 2027 workbook/January bindings; retain exact existing 2026 years/months/statistics. Discover actual spreadsheet ID, tab name, date encoding/range, headers/category storage currency, native/base currency behavior, rate cells, daily/monthly/annual category and total sources and CHF bindings. Confirm any intentional changes to categories/IDs from the 2026 catalog and keep preference compatibility. Do not copy assumptions from 2026 addresses until verified. Date selects year/month; January is the only configured 2027 month. Missing later months must fail safely or appear as unconfigured chart gaps according to existing contracts. Verify historical 2026 access and year selection in existing statistics UI, and record any necessary behavior change before implementing it. Existing Add/Edit, deductions, comments and default-denial safeguards remain authoritative.

## 4. Data stores
| Store | Purpose |
| --- | --- |
| Expences 2026 | Read-only reference for audit, existing Production historical expenses and statistics |
| Expences 2027 | Owner-created January workbook and surviving totals sheets, approved formula/FX corrections and future actual entries |
| Isolated App Testing workbook / synthetic fixtures | Local/Preview year-routing and write-behavior tests, separately approved safe test data only |
| Existing private environment configuration | Year/month and statistics bindings; real workbook IDs and credentials stay private |

## 5. Extension points
Each subsequent 2027 month can be configured after the owner creates it and its mapping/formulas/totals are verified. Existing year routing supports later annual workbooks. An increase in currencies uses the established explicit rate-cell binding model, with only verified formulas and references. No new database, endpoint, service or dependency is planned.

## 6. Security and isolation
Use only the existing verified owner read-only grant for discovery and reconciliation; use existing owner write access only for agreed exact 2027 formula/rate updates. Keep Household Production and isolated Personal Preview grants/configuration separate. No provider credentials or financial source data in Git or public logs. No worksheet structure changes, real financial test submissions outside the agreed section 7 exception, permission upgrades or different providers without user agreement. Behaviour changes require observed RED → GREEN → refactor evidence; sheet-only corrections require controlled before/after and independent reconciliation evidence. Use existing explicit Preview/Production gates and rollback workflow.

## 7. Owner-authorized temporary real January integration test
The owner expressly expanded testing scope to register every category in real January 2027, check calculations and delete all test entries. One selected blank Jan 14 row is the sole target. Use existing backend application preview/save and owner credentials through established adapters for 25 app-mapped categories, multiple currencies and Utilities 10,000 KZT, with two separately exercised native manual USD/EUR buckets in the same row. Capture exact before-state and a private per-write journal; independently compare each amount, source total and app read projection. Always clean up only verified test formulas/values, then re-read all source/aggregate outputs and compare to baseline. This explicit real test exception is limited to the selected 2027 row and excludes all 2026 data and arbitrary real financial writes. No new app endpoint or security bypass.

## 8. Confirmed spending definition for 2027

Daily column A includes each expense column with native UAH/USD/EUR conversion, excluding refundable Utilities. Monthly A34 is the sum of daily A2:A32 and B34 independently sums converted monthly category cells excluding G34. Lessons are included in the daily/month/year totals and grouped with School in J57 for the existing chart/annual lookup. B38 includes any separate B36 adjustment, currently blank; E38 is the CHF equivalent of B38. Keep the original chart ranges and 2026 sources. The owner-approved targeted Lessons/School/Utilities retest validated both live worksheet totals and existing app readbacks before exact cleanup.

## 9. Compact private mapping configuration

Production's aggregate environment-variable limit requires lossless compressed storage for the growing annual workbook mapping. The bootstrap parser recognizes `gzip:` plus canonical base64url of UTF-8 JSON in the existing `EXPENSE_WORKBOOKS_JSON` setting, with bounded encoded and decoded sizes. The decoded JSON goes through the same version 1/2 schema and authorization-independent range checks. Plain JSON remains supported for existing development and Preview settings. No new setting, dependency, public endpoint, worksheet identifier or business logic is introduced. Keep the original JSON private for controlled verification and rollback evidence.
