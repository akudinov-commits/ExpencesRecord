# Category entry preferences — Architecture

## 1. Pipeline / Integration
Existing signed-in Settings -> existing device preference adapter -> Add draft and category picker. Existing protected context supplies the allowed categories for the selected date. Only a confirmed Add save updates the remembered category.

## 2. Component diagram

```mermaid
flowchart LR
  S[Settings] --> P[Existing preference adapter]
  P <--> L[Existing phone localStorage]
  P --> D[Add draft]
  C[Existing expense context] --> D
  D --> A[Existing Add preview and save]
  A -->|Confirmed saved category and currency| P
```

## 3. Data flow
- Fresh entry (initial mount or after confirmed save): remember uses last confirmed category, fixed uses its explicit ID, ask starts blank. Only available IDs are selected. An unavailable or unset preference leaves the picker blank.
- Settings has a separate Expense category radio group with the same labels as Expense currency. Fixed mode shows the existing icon picker populated from all configured categories; favorites only order Add choices. Preserve and identify unavailable fixed IDs.
- Record last-used category in all modes after confirmed Add success, including comment failure/unknown after amount save. Failed or uncertain expense saves, ordinary selection, and Edit never update it.
- Preserve manual selection and the category of an active draft across Settings, review/back and context refresh. If its category becomes unavailable, only show a blank selection and require an explicit valid choice or restoration of the available category. Never automatically move pending amounts to a different category. Existing date-change deduction rules and validation continue.
- Reset clears category and currency preferences only. Desktop/tablet Add behavior remains as before.

## 4. Data stores
| Store | Change |
| --- | --- |
| Existing expences-record.expense-preferences localStorage key | Extend validated v1 record with categoryMode, fixedCategory, lastUsedCategory; restore legacy v1 records as Remember last used with no category history; keep stored favorites/currency settings. |
| Existing Google Sheets workbook | Existing Add path and validation. |

## 5. Extension points
Reuse the existing preference storage, shared radio/field/picker design and Add draft/registration boundaries. Use shared settings styling for the two groups.

## 6. Security & isolation
[ADR 005](../../adr/005-mobile-local-preferences.md) remains authoritative. Validate stored IDs/modes, bounds and keys. Category preferences contain only IDs and mode. No new endpoint, storage key, credentials, financial draft persistence, or server-side preferences. Existing backend validation remains authoritative.
