# Expense save feedback and Edit deduction follow-up — Architecture overview

## 1. Pipeline / Integration

A confirmed Add result reaches the existing feedback UI. Edit reads the existing source snapshot and same-date category context before presenting a reviewed formula change.

## 2. Component Diagram

```mermaid
flowchart LR
    A["Add save result"] --> F["Feedback lifecycle"]
    S["Edit snapshot"] --> E["Existing Edit form"]
    C["Same-date category context"] --> E
    E --> V["Existing preview and save"]
```

## 3. Data Flow

### 3.1 Inbound / Ingestion
Use the existing Add outcome and the existing Edit snapshot and context. Reproduce the missing selector using synthetic cell state.

### 3.2 Processing / Event Handling
Dismiss confirmed success after a short, accessible interval. Keep warnings and uncertain or partial outcomes available. Inspect how structured versus custom formula classification, context loading and comment recovery affect the Edit selector before choosing a correction.

### 3.3 Query / Serving
For an eligible structured cell, show the existing Deduct category control and the referenced amount where available. Use the existing Edit review and version checks. When the source requires custom editing, explain the restriction and preserve the exact formula.

## 4. Data Stores Summary

| Store | Technology | Purpose |
| --- | --- | --- |
| Add feedback and Edit draft | Existing React state | Dismissal, selector visibility and the in-progress draft |
| Expenses | Existing Google Sheets workbook | Existing reviewed expense formulas |

## 5. Extension Points
Reuse the existing Notice, DeductionField and Edit review. Prefer a targeted frontend correction if the reproduced issue is in display or state. Settle a classification change separately if needed.

## 6. Security & Isolation
Follow [ADR 009](../../adr/009-same-day-category-deductions.md). Preserve owner protection, dependency validation, safe custom editing, reviewed saves and source-only writes. Use synthetic data for verification.
