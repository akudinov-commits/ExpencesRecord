# Expense overview — Architecture overview (approved)

The owner approved the concrete screen and read contract in step 01 and added a frozen totals footer and reusable checkbox dropdown. The following design is approved for implementation.

## 1. Pipeline / Integration

```mermaid
flowchart LR
  M["Signed-in menu"] --> V["Expense overview"]
  P["Existing phone-local favorites"] --> V
  V --> C["Frontend overview client"]
  C --> R["Protected monthly overview route"]
  R --> A["Read-only overview use case"]
  A --> W["Existing annual workbook mapping"]
  A --> S["Existing bounded SheetReader"]
  S --> G["Google Sheets"]
  V -->|Double-tap reveals +; explicit Add| D["Existing Add draft"]
  D --> E["Existing preview/recheck/save workflow"]
```

| Stage | What happens | Where |
| --- | --- | --- |
| Navigate | Open Expense overview from signed-in menu; default to today/current month | Existing navigation, overview screen |
| Read | One bounded monthly request; application selects configured year/month and validates dates/categories | Protected controller, application, existing reader |
| Display | Filter configured columns using favorite IDs and current multi-selection; show authoritative calculated cell values and monthly totals | Frontend, reusable grid |
| Add | Deliberate secondary action carries only date and category ID to Add | Existing Add draft and save flow |

## 2. Component diagram

```mermaid
flowchart TB
  UI["New overview screen"] --> GRID["New reusable frozen grid"]
  UI --> CHOICE["Reusable checkbox dropdown"]
  GRID --> ICON["Shared category icon artwork"]
  CHOICE --> ICON
  UI --> PREF["Existing mobile preference adapter"]
  UI --> CLIENT["New typed overview client"]
  CLIENT --> CTRL["New protected HTTP route/controller"]
  CTRL --> USE["New application monthly read policy"]
  USE --> MAP["Existing year/month mapping"]
  USE --> AUTH["Existing owner read grant"]
  USE --> READER["Existing SheetReader port and Google adapter"]
  UI --> ADD["Existing Add screen"]
```

New UI/HTTP/application components stay in their existing architectural layers. Shared icon artwork is reused by the existing category picker and overview. No new service, provider, database, credential or dependency is anticipated.

## 3. Data flow

### 3.1 Input
The selected calendar date defaults to the phone's local today and determines the visible month. Display calendar rows in date order, with weekday labels and today highlighted and brought into view. Confirm the precise date/month control in step 01. Category selection starts with the intersection of available categories and stored favorite IDs, ordered as favorites. With no favorites, show a clear empty grid and a category selection action. Temporary selections remain screen state; they do not modify favorites or fixed/remembered category preferences.

### 3.2 Read policy
Proposed protected month query (e.g. GET /api/expense-overview?month=YYYY-MM). Use authorized household subject and independently validated owner read credentials, explicit annual workbook/month mapping, bounded sheet metadata and a bounded monthly rectangle with date rows, category headers, values and configured totals cells. Reuse existing date-encoding, raw-cell indexing and mapping validation where suitable. No per-day Add-context fanout. Return a bounded catalog of stable IDs/labels/native storage currency and a set of dates and calculated cell observations; the exact DTO and fallback rules are agreed in step 01. Show actual recorded values only for valid mapped dates, marking missing calendar dates unavailable. Distinguish genuinely empty cells, recorded numeric zero, negative amounts, unconfigured/missing dates, and unavailable/error values. The app does not calculate FX, totals, deductions or formula results for the grid. Do not send formulas, comments, spreadsheet IDs, sheet coordinates or credentials as part of the overview read response. A cell's storage currency may differ from the workbook base currency; label amounts accurately.

### 3.3 Grid and Add handoff
A semantic grid/table has a frozen date column, frozen icon-and-label header row, frozen monthly totals footer and fixed top/bottom corners. Its scroll region supports both axes without shifting the page. Use the existing two-decimal amount presentation, color tokens and themes; long labels and large amounts remain legible. The + is initially hidden. Double-tap or double-click the same stationary eligible cell to reveal its small + glyph with a safe touch target; movement, scroll, pointer cancellation, changing date/category selection or selecting another cell dismisses it. Keyboard and assistive technology can reveal the same action deliberately. Revealing never navigates. Only explicit Add activation on a supported selectable date/category opens the existing Add screen; future/unmapped targets are excluded under existing Add rules. The handoff carries date and stable category ID, with an explicit selection taking priority over the default category for that draft. Protect any unsaved Add/Edit/review state under the existing navigation safeguards. Reopening the overview after a save refreshes current monthly data and retains the in-session overview choices. Existing Add validation, review, conflict handling and write behavior remain authoritative.

## 4. Data stores

| Store | Technology | Purpose |
| --- | --- | --- |
| Existing annual workbooks | Google Sheets | Authoritative expenses, formulas and calculated cell values |
| Existing mobile expense preferences | Browser localStorage | Existing favorite category IDs only |
| Overview view state | React memory | Month, selected columns, loaded observations and revealed cell |

## 5. Extension points
Reuse the existing category artwork and picker conventions, date controls, amount formatter, Notice/Status, navigation shell and SheetReader. The protected HTTP controller validates the query and maps the application result. Application policy resolves mapping and read semantics; infrastructure remains generic Sheets I/O. No direct Sheets access in the frontend.

## 6. Security & isolation
Follow Accepted [ADR 001](../../adr/001-layer-boundaries.md), [ADR 002](../../adr/002-sheets-authority-and-year-routing.md), [ADR 003](../../adr/003-google-authentication-and-access.md), [ADR 005](../../adr/005-mobile-local-preferences.md) and [ADR 011](../../adr/011-two-person-expense-entry.md). Deny unauthenticated or unlisted users, validate owner credential subject, bound the query and DTO, avoid financial payload logging and use no-store responses. Preview uses its existing isolated test workbook and Personal login; Production uses its existing household access and real workbook. No real financial test writes. Add continues through its existing protected write paths and fresh-state review.
## Step 01 — Concrete approved design

### Screen
Use the existing signed-in shell and Expense overview menu action, with a simple grid icon. At 320 CSS px, date control and Categories chooser occupy the available content width; the grid owns its horizontal and vertical overflow. Reuse the existing date field including the icon-only Today action with a distinct DOM ID for the overview. A chosen date determines the displayed month and scrolls its row into view. Same-month date changes do not trigger another monthly query. The selected local current-day row receives a theme-compatible highlight and visible Today label. Use the shared typography, icon color, light/dark tokens and amount formatter.

Illustration (synthetic amounts; actual existing SVG icons appear beside their respective header labels):

```text
Home              ExpencesRecord       ⋯
Expense overview
Date       [Today · Sat, 19 Dec 2026] [Today icon]
[Categories · 3 selected                  ▾]

╔═══════╦═══════════════╦══════════════╦══…
║ Date  ║ 🛒 Supermarket║ Electronics  ║ Taxi …
║       ║ KZT           ║ KZT          ║ KZT
╠═══════╬═══════════════╬══════════════╬══…
║ 17 Thu║     15,000.00 ║ —            ║ …
║ 18 Fri║      8,500.00 ║    50,000.00 ║ …
║ TODAY ║     32,450.00 ║ —            ║ …
║ 19 Sat║              ║              ║ …
║ 20 Sun║ —            ║ —            ║ …
╠═══════╬═══════════════╬══════════════╬══…
║ Total ║    145,950.00 ║    50,000.00 ║ …
╚═══════╩═══════════════╩══════════════╩══…
    frozen ↑       scroll both axes →
```

Header labels wrap rather than clip; actual amount columns size to accommodate amounts. A sticky date column, sticky header row, sticky bottom totals footer and higher-z-index sticky top/bottom corners use opaque theme backgrounds. Header includes each category's actual currency code. Normal empty value is an em dash, zero is 0.00, negative values preserve sign, and missing/date-unmapped or errored cells display Unavailable (never zero/blank). All calendar dates can be displayed in order, with missing mapped rows explicitly unavailable and inert. No favorites shows a simple empty state prompting category selection. The reusable generic checkbox dropdown shows selected count and expands a checklist of supplied options; the overview supplies actual available categories with shared icons; chosen favorites retain order, new manual choices append in chosen order. Filters are in-memory only for this signed-in overview instance. Preserve valid selected IDs while navigating months; temporarily unavailable IDs do not result in phantom columns. Reopening overview during the same app session retains selection/date and refreshes observations. A new session seeds from device favorites.

### Protected query and response

`GET /api/expense-overview?month=YYYY-MM` (single required query key, 1900–9999 and valid month; duplicate, extra or invalid keys rejected). Exact route uses existing default session middleware and no-store/no-referrer headers. Application query `ExpenseOverviewQuery.execute(subject, month)` checks approved household subject and the separately validated owner read credential. It uses existing parsed mapping source, `listSheets` and one `readCells` call for the configured bounded month rectangle (maximum 20,000 cells), extending it to configured monthly total cells when possible. Reuse `storedDate` and `indexSheetCells`, verify unique year/month/sheet/date and matching unique category headers, and reject inconsistent configured bounds or dates. No FX reads outside the monthly rectangle, no calculation, no registration/preview call or write. Use existing MappingError/status contract: malformed 400, unlisted/credential subject 403, year/month absent 404, invalid mapping 409, unavailable/missing source/grant/read 503.

Minimal public result, with aligned cells in the same order as categories:

```ts
type OverviewCell =
  | { status: 'empty' | 'unavailable' }
  | { status: 'recorded'; amount: number };
type OverviewResult = {
  month: string;
  categories: { id: string; label: string; currency: string }[];
  rows: { date: string; mapped: boolean; cells: OverviewCell[] }[];
  totals: ({ status: 'available'; amount: number; currency: string } | { status: 'unavailable' })[];
};
```

Return at most 200 categories and 31 ordered calendar rows. Currency is configured category storageCurrency or workbook baseCurrency for legacy mappings. For an unmapped date, mapped=false and all observations unavailable. For a mapped row, missing cell or scalar blank without error/formula is empty; finite effective numeric amount (zero/negative included) is recorded; formula without finite numeric result, error or nonnumeric scalar is unavailable. Monthly totals align with categories in the same order and come from existing category.monthlyTotal bindings, including each binding's actual currency. Missing/invalid/unreadable or nonnumeric total cells are unavailable. If a total row is outside the grid rectangle, extend the rectangle only while within the existing cell bound; if not possible, use at most one supplemental bounded totals rectangle for remaining valid footer cells. Never sum daily amounts, convert currencies or make per-category reads. No formulas, comments, coordinates, workbook/sheet names or credentials are projected. Frontend client checks response month, strict IDs/ISO codes/labels, category uniqueness, complete ordered dates, bounded size (1 MiB max), exact aligned cell and monthly total counts, valid currency and finite amounts and mapped=false consistency, and handles missing/invalid response with existing API error/status patterns. Use `cache:'no-store'`, same-origin credentials and redirect error.

### Navigation and gesture design

The overview is a signed-in screen. Preserve existing Add/Review/Edit state when merely viewing or changing filters. It loads when opened and on month change/reopen, cancels stale response effects, and does not read while closed. On valid mapped nonfuture cells whose amount is recorded or empty, double-tap (stationary, same cell, short interval) or desktop double-click reveals one +. Native scrolling is allowed; use touch-action manipulation where required to avoid double-tap zoom. Cancel gesture if pointer moves, scrolls or cancels, and hide on scroll, another cell activation, date/filter change or Escape. Keep glyph small with at least a 44 px interactive target; pressing the amount twice never starts Add. Focused keyboard/assistive activation reveals the same explicit Add button; use row/column labels and visible focus.

When + is pressed, open the existing Add screen with a fresh draft having exact selected date and category (explicit category held against default), including existing currency-mode selection. If the current Add form contains amount/stack/comment/deduction or review, first show a concise dismissible "Keep draft" / "Discard and open" confirmation. Cancel preserves the existing draft. Active Edit must be completed or cancelled before starting another Add; overview remains read-only. Existing unknown-save and pending-comment recovery remain visible and retain their own targets. Busy/previewing/saving/logout navigation guards are enforced. The normal Add context validates the target and preview/recheck still decides writes. Returning to overview triggers a fresh query, preserving in-session filters and month, with no automatic opening of Add.

### Implementation boundaries
Extend the existing mapping runtime wiring using shared source/read-credential/reader construction; preserve existing context callers and use new application/controller/route and typed frontend API module. Add reusable generic checkbox dropdown, shared category icon and frozen table/gesture component with the existing artwork and UI tokens. Keep screen-specific monthly data, preference filtering and Add navigation orchestration in the overview/expense features. No new service, storage, dependencies or cloud settings.
