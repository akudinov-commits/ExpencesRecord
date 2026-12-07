# Expense picker icons

## 1. Pipeline / Integration

Screen-owned choices and value → shared category or currency picker → selected ID or ISO currency code → existing screen state and requests.

## 2. Component diagram

Add, Edit, shared deduction field, Settings and Statistics each use the appropriate shared picker. The shared picker primitive owns list display and keyboard interaction. Category and currency visuals live with the shared components.

## 3. Data flow

Category IDs and labels and currency codes come from the existing screen data. Icons decorate the selected value and list options. Selection continues to emit the exact value the existing screen expects.

## 4. Data stores

The mapping is frontend presentation code. Existing preference storage and Sheets connections supply the same data.

## 5. Extension points

A new category or currency works with its neutral icon and label until it receives a specific icon. Existing category label aliases can share artwork.

## 6. Security and isolation

Keep workbook access, financial rules and authentication in their existing layers. Use local icons and no third-party requests.
