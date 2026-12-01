# Statistics category sorting architecture

The existing Statistics screen receives an ordered list of labels and numeric amounts from the approved read-only query. Assign each row its current palette position first. Render the pie from that source order and render the list from a separately sorted copy. The UI keeps the choice in component state across period, year and view changes while the screen stays open. Opening a new Statistics screen uses highest first.

Sort finite amounts numerically. Keep missing amounts at the end in either direction and retain input order among equal amounts. Preserve the existing amount formatting and color associations. Reuse the existing Field and native Select for the Sort by amount control above the list.

See [ADR 010](../../adr/010-read-existing-expense-statistics.md) and the [archived Statistics feature](../archive/expense-statistics-checklist.md).
