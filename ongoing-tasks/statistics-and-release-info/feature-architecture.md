# CHF chart, amount display and release information — Architecture

## 1. Pipeline / Integration

```text
Google Sheets calculated totals → existing bounded read-only adapter
   → Statistics application query → existing protected endpoint → React Statistics
Existing precise expense data → shared display formatter → React Statistics / Add / Edit
Checked source release information + Production release date → built app → signed-in About
```

## 2. Component Diagram

| Component | Status | Role |
| --- | --- | --- |
| Annual Google workbook and read adapter | Existing | Supply calculated values through configured cells. |
| Statistics bootstrap, application query and protected HTTP route | Existing, extended | Validate configuration, authorize and assemble the optional CHF monthly series, then project safe response fields. |
| React Statistics, Add, Edit and navigation | Existing, extended | Select the annual series, render amounts and open About. |
| Shared display formatter and compact About view | New frontend code | Format display amounts and present the version, date and release note. |
| Git and checked Vercel Preview/Production delivery | Existing | Bind the release information to the delivered app. |

## 3. Data Flow

### 3.1 Inbound / Ingestion

Reuse each configured month’s `monthlyChfTotalCell` and the existing annual CHF total binding. In 2026 the source is `E37` on Jan–Dec and `Totals!K17` for the headline. Continue to use each environment's own bindings. The yearly CHF bars reflect each month's source formula and the headline reflects the annual formula. Their totals can differ because rates and adjustments differ.

### 3.2 Processing / Event Handling

The application assembles CHF points keyed by configured period from finite calculated values, preserving signed values, zero and missing values. Keep workbook identifiers, cell addresses and rates out of the API response. Keep the existing response usable without CHF, and preserve bounded read concurrency. The controller delegates the query and projects the result. The adapter performs read-only I/O.

The frontend formats monetary display with exactly two decimals. It uses full-precision values for geometry, category sorting, entry state and save requests. Editable amounts retain their digits and grouped-input behavior. Exact custom formulas and comment text stay verbatim.

### 3.3 Query / Serving

Use the existing protected, no-store Statistics resource and typed frontend client. The annual Over time selector defaults to KZT for the current workbook. When CHF is selected, the chart, detail labels and primary headline use the matching CHF data. An unavailable month remains a gap and an actual zero is displayed as 0.00. Use the annual headline supplied by the workbook, including its unavailable state if missing.

Open About through the existing signed-in navigation, directly below Sign out. The About view reads the release information bundled with the app. Keep one version and summary source in the repo. Record the actual publication date during the Production release, never from an ordinary build or the viewer’s clock. Before publication, Preview can show that date as pending. Reuse existing menu and screen components. Preserve the separate public OAuth About page.

## 4. Data Stores Summary

| Store | Technology | Purpose |
| --- | --- | --- |
| Annual and synthetic test workbooks | Google Sheets | Existing calculated totals and separately configured read-only test data. |
| Release information | Git and existing delivery | Version and two-sentence release summary tied to the delivered build, with date established during Production publication. |

## 5. Extension Points

New years use their verified workbook mappings. New versions use the same release information and About view, following `MAJOR.MINOR.PATCH`. Step 03 details how to supply and validate the Production publication date through existing delivery before implementation.

## 6. Security & Isolation

Preserve existing approved-account authorization and the owner's read-only Sheets grant for Statistics. Keep all workbook bindings and credentials server-side. Release information contains only the version, publication date and short change summary. Use synthetic fixtures and read-only hosted checks.
