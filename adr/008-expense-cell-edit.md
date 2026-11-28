# 008 — Reviewed expense-cell replacement and latest native comment editing

## Status
Accepted — 2026-11-28. The owner explicitly approved the concrete backend contracts and this ADR with "Ok, approved", after approving the UX with optional first-comment creation. This record does not authorize external fixture mutation, publication, merge or Production release.

## Context
Add only appends amounts and inserts new native comments. Edit must deliberately replace one existing mapped cell, preserve custom source when unchanged, and update only the latest existing comment or create the first comment when absent. Controllers, application and infrastructure remain separated under ADR 001; credentials/security remain ADR 003.

## Decision
- Use the three protected snapshot/preview/save contracts and minimum inward-owned edit/comment interfaces in the [feature architecture](../ongoing-tasks/expense-cell-edit/feature-architecture.md). Keep Add behavior compatible and reuse current manual composition, mappings, credentials, writer and state-checksum port; add no dependency, store or private setting.
- Structured editing is available only for losslessly recognized ordered currency terms. Opaque source stays exact custom text. Changed custom formulas use the approved bounded arithmetic/reference/SUM/ROUND validator and current precedent checks, without promising general Google formula compatibility, proposed FX totals or a provider dry run. Unchanged source is never rewritten for a comment-only edit.
- Latest means the uniquely newest exact-cell thread head by creation timestamp, not an edited older thread/reply. Only the owner's open/nondeleted latest head is editable; resolved/deleted/ambiguous/uneditable heads remain read-only. Preserve older heads/replies and do not silently fall back. A complete absence permits optional first-comment insertion; blank input leaves absence unchanged. No clear/delete operation.
- Bind original cell/mapping/complete comment state to an expected version and exact reviewed proposal/rate/precedent state to a proposal version. Freshly authorize/resolve/read/validate/recompare immediately before the exact permitted replacement/update/insert plan. No client-chosen Google target or comment IDs.
- Extend the existing exact writer with mutually exclusive commentUpdate for updateCommentPost, alongside the existing insertion path. Preserve separate expense/comment outcomes and ADR 007's no automatic ambiguous replay and remaining final-read/dispatch race. New-comment or stale-state changes require fresh review.

## Consequences
The owner gets Add-like structured/custom editing and optional comments without a spreadsheet redesign or database. Arbitrary Sheets syntax remains outside the app's safe replacement grammar, though the original is visible and an unchanged formula can accompany a comment edit. Only own posts can be updated by Google's API. Read-only discovery proves retrieval/metadata shape, not update success; controlled synthetic integration and owner review remain required before release.

## Primary references
- [Google native comments, range reads, own-post edits and partial outcomes](https://developers.google.com/workspace/sheets/api/guides/comments).
- [Exact updateCommentPost request](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/request#UpdateCommentPostRequest).
- [Comment thread/post schema](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets#CommentThread).
- [Batch/collaborator limits](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate).
