# Expense amount formatting

## Integration

The existing Field and TextInput semantics are reused by one amount input in the web design system. Both Add and structured Edit use that control.

```mermaid
flowchart LR
    Input["Typed or pasted amount"] --> Format["Amount input groups integer digits"]
    Format --> Draft["Existing Add or Edit draft receives plain text"]
    Draft --> API["Existing validation and preview/save API"]
```

## Data flow

Use spaces for integer groups and retain the decimal separator and typed precision, including trailing zeros. Keep a draft's ungrouped value distinct from its displayed form. Reposition the caret by the count of ungrouped characters so editing near separators stays usable. Supported pasted spaces include regular spaces, nonbreaking spaces and narrow nonbreaking spaces. Leave validation decisions to the existing form and backend.

## Stores and boundaries

Formatting lives in the web component only. Existing form state, API inputs, authorization, Google Sheets formulas and storage continue to use the current application and infrastructure.
