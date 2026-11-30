# Expense save feedback and Edit deduction follow-up — Architecture overview

## 1. Pipeline / Integration

Use the existing signed-in navigation, app feedback state and expense review flow.

```mermaid
flowchart LR
    N["Options panel"] --> M["Settings or Sign out"]
    O["App outcome or validation"] --> F["Shared dismissible feedback"]
    A["Confirmed Add result"] --> T["Five-second message lifetime"] --> F
    S["Existing Edit snapshot and date context"] --> E["Edit deduction picker"] --> R["Existing review and save"]
```

## 2. Component Diagram

```mermaid
flowchart TB
    App["App and feature views"] --> Nav["Shared AppNavigation"]
    App --> Feedback["Shared UI message presentation"]
    Add["Add registration state"] --> Feedback
    Edit["Edit and recovery state"] --> Feedback
    Edit --> Picker["Existing DeductionField"]
    Edit --> API["Existing protected Edit API"]
    API --> Sheets["Mapped Google Sheet"]
```

The navigation and generic feedback presentation belong in the frontend design system. App and feature callers own actions, validation, outcome and draft state. The backend application owns authorization, formula classification, dependency validation and write planning.

## 3. Data Flow

### 3.1 Inbound / Ingestion

Navigation supplies Settings and Sign out actions. App views supply informational, progress, success, warning, error and validation feedback. Existing Edit snapshot and date context supply the primary expense and candidate categories.

### 3.2 Processing / Event Handling

The feedback surface gives each message occurrence a small × with an accessible label and a comfortable touch area. A close action dismisses that presentation. Validation, busy states, required review, and retry or recovery actions are kept in their owning flows. New occurrences can present the same message again. Only fully confirmed Add success uses the five-second timeout in this feature. Its expiry is bound to that notice.

The Options panel presents regular-weight labels and a decorative Settings gear and Sign out right arrow. Settings is the first action. Sign out sits below the divider using a quieter readable color.

### 3.3 Query / Serving

Eligible Edit shows Deduct category after the amount controls and before Comment, matching the Add form and lets the owner inspect the selected category's same-day amount before review. Explain an empty or unavailable amount and any custom formula restriction. Preserve exact custom text and use the existing review and version checks.

The Add Date component pairs the native date input with a small Today icon action. The expense draft selects the current local date through the existing guarded date-change flow and refreshes the associated context.

## 4. Data Stores Summary

| Store | Technology | Purpose |
| --- | --- | --- |
| Current message and Edit draft | Existing React state | Dismissal, expiry, current context and unsaved edits |
| Recorded expenses | Existing Google Sheets workbook | Existing reviewed expense formulas and same-day links |

## 5. Extension Points

Reuse the UI layer and update the [design system](../../docs/design-system.md) and local gallery during the message step. Reuse existing expense clients, DeductionField and Edit review. Use the reproduction to guide any targeted correction. Material formula classification changes follow the existing architecture review process.

## 6. Security & Isolation

Preserve the existing owner gate, review and version checks, one same-day deduction link, dependency policy, and writes limited to the primary cell. Verification uses synthetic fixtures. [Same-day deductions ADR](../../adr/009-same-day-category-deductions.md)
