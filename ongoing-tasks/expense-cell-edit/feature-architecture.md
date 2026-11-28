# Expense cell Edit — Architecture

## 1. Pipeline / Integration
Status: implementation requested on 2026-11-28; step-01 design approved with optional first-comment creation on 2026-11-28; step-02 contracts/ADR 008 approved on 2026-11-28. Accepted ADR 008 governs the concrete contracts below. Steps 01–05 and checked Preview passed. The user approved main/Production release on 2026-11-28; checked main `a684505` is deployed and nonmutating Production verification passed. Detailed owner phone-test results remain unreported, separately from release signoff. Add remains its existing operation; Edit deliberately replaces one reviewed selected-cell value/formula and optionally updates only its latest comment, or creates the first comment when none exists.

```text
Selected date/category recorded-data note -> Edit snapshot -> application classification
    -> recognized lossless rows OR exact custom text -> reviewed proposal
    -> independent authorization + fresh cell/comment check -> exact permitted write plan
    -> Google cell/latest-comment adapter -> truthful result -> refreshed entry/month context
```

## 2. Component Diagram
| Component | Responsibility | Status |
|---|---|---|
| Existing shared UI/tokens | Generic controls, cards, disclosure, notices, focus/theme | Reuse |
| Expense Edit orchestration | Draft/mode/review/outcomes and same-origin typed client | Implemented locally; no Google/authoritative formula policy |
| API transport | Closed input validation, verified principal, delegation, response mapping | Implemented locally under Accepted ADR 008 |
| Application editing use cases/ports | Authorization, configured target, lossless classification, custom validation, latest-comment selection, proposal/fingerprint/replacement policy | Implemented locally with inward-owned ports under Accepted ADR 008 |
| Existing Google readers/writer plus approved comment capability | Bounded raw provider reads, exact cell/comment update and error translation | Existing plus locally implemented mechanical comment-read/update extension; selection/authorization stay inward |
| Existing bootstrap | Validated private config and approved wiring | Approved Edit factory wired locally; no new setting or dependency |

No new service, database, durable receipt, hidden sheet, metadata lock or library is selected. A focused new comment-reader adapter implements the inward-owned port proposed in step 02.

## 3. Data Flow
### Inbound / snapshot
Only the configured owner can load Edit for a mapped date/category. Application resolves workbook/tab/row/column server-side, reads the exact current value/formula/calculated total and enough bounded comment state to identify the latest attached comment. Native cell comments are distinct from notes. Latest ordering/ties/replies/resolved/deleted handling and edit rights are established in step 02; do not guess from provider response order or fall back to editing an older comment.

### Processing / validation
Expose structured rows only when numbers, signs, grouping, per-term currency/reference meaning and native-storage treatment can be recognized losslessly. Do not infer historical currencies from effective totals or numeric rate values. Otherwise present the exact formula text in custom mode; parse failure is not a reason to remove custom editing. Opening/canceling/switching modes must not silently rewrite the source expression. Mixed recognized currencies require appropriate per-term controls rather than forcing Add's one-currency stack assumption.

Structured recognition and admissibility of edited custom formulas are separate policies. Step 02 must verify and agree syntax/reference/function validation and error handling before writes; neither balanced parentheses nor provider request acceptance proves correctness. This scaffold does not promise support for every Sheets function or an unimplemented provider dry run. Preserve exact unchanged custom content and original current Google total; do not fabricate a calculated proposed total. Any newly allowed syntax/functions/references must be explicitly agreed rather than silently weakening existing fail-closed policy.

Review shows current and proposed value/formula and latest-comment text. Date/category identify one selected cell; moving expenses is outside scope. Latest-comment-only edit preserves every older comment/reply. When no comment exists, the optional empty Comment field may create the first comment after review; leaving it blank performs no comment operation. Blank replacement of an existing comment does not delete it. Cell clearing and comment deletion are excluded. Bind the proposal to original cell state and relevant latest-comment identity/content/state, re-resolve/recheck before commit, and reject stale/manual/new-comment changes according to the approved contract. Never trust a client-supplied Google target to choose a different cell/comment.

### Serving / saving
Existing encrypted owner sessions, no-store responses and same-origin Origin/CSRF apply. Controllers delegate; application emits the exact allowed replacement/update plan; infrastructure performs mechanics without expense/comment-selection policy. Separate expense and comment outcomes stay truthful for denied/partial/unknown responses; no automatic replay of a dispatched ambiguous write. Preserve Accepted ADR 007's remaining final-read/commit race; a fingerprint is not a lock or exactly-once guarantee. An edit-policy ADR/extension is agreed in step 02 before implementation.

## 4. Data Stores Summary
| Store | Purpose | Change |
|---|---|---|
| Existing annual Google workbook | Original expense cell, formula/FX/aggregates and anchored comments | Only deliberately reviewed target edit; no structure/format redesign |
| Existing separate test workbook | Authorized synthetic cell/formula/comment fixtures | Concrete controlled setup reviewed before mutation |
| Existing private server settings | Owner/client/grants/mappings | Reuse; no scaffold change |
| Frontend memory | Unsaved draft, edit snapshot, CSRF, pending outcome | No financial/comment/token persistence |

## 5. Extension Points
Keep Add's public behavior/contracts compatible. Reuse current bounded reader/mapping/security/primitives where sufficient, with only approved inward-owned editing/comment capabilities added. Future mobile preferences remain after Edit; bulk changes, history and broader concurrency/recovery mechanisms need separate agreed scope.

## 6. Security & Isolation
Default owner authorization at transport and application; exact configured date/category and native cell-comment anchors; no arbitrary workbook/range/comment targeting, direct browser Sheets access or credential exposure. Treat formulas/comments as untrusted input and display plain text, with application validation before permitted writes. Raw provider state stays bounded and identifiers/credentials/financial text stay out of diagnostics and Git. All fault/behavior tests start RED using synthetic ports/data. Real workbook discovery is read-only and never a financial fixture; live test edits require a reviewed isolated setup. Existing Production is live, so new Edit publication, alias changes, merge and Production activation require their own explicit approval. Design preparation changes no API, application logic, adapters, DI, dependencies, configuration or deployments; implementation follows the approval gates above.

### Step 01 — Approved interactions (2026-11-28)

Use the existing Apple-inspired/teal tokens, controls, spacing and Options-selected appearance. The in-conversation mockup is synthetic; it performs no API calls or saves. Preview-only state controls are outside the depicted product and will not appear in the application.

| Screen/state | Approved interaction |
|---|---|
| Entry | Edit sits beside the selected date/category's recorded amount, before the small monthly total. Numeric zero remains editable existing content. A fresh snapshot determines whether content still exists; empty target returns to Add without writing. |
| Edit amounts | Date, weekday, Today/Past and category remain visible but fixed. Each recognized term has an amount and currency, including mixed currencies; add/remove rows deliberately, retaining at least one. Show the actual current storage-currency total and original-formula disclosure. |
| Custom formula | If the application cannot recognize lossless rows, open exact original text directly, including source whitespace/references. A recognized expression also offers Edit formula. Moving an edited structured draft into custom text is deliberate and uses the backend proposal, never a frontend FX calculation. No automatic conversion back into rows; Back/Cancel preserves the in-memory draft or asks before discarding. |
| Latest comment | Show only the latest comment's original text plus an editable draft when provider permissions allow. Older comments/replies stay unchanged. No comment present means an empty optional Comment field; nonblank reviewed input creates the first comment, while blank input leaves it absent. Latest uneditable comment is shown read-only; never substitute an older one. Final feasibility/permissions behavior is established in step 02. |
| Review | Always required for Edit, including a single amount or comment-only change. Show fixed identity, actual current total, original and exact proposed formula/value, original and proposed latest comment. Explicitly state replacement of the selected contents. Do not estimate a new FX-converted total. Back returns to the draft; Save changes is enabled only after server validation and a real change. |
| Conflict | No overwrite. Retain the draft in memory and load the fresh cell/comment for comparison, then require deliberate renewed review. Reload must not silently replace the user's draft. |
| Outcome | Distinguish fully saved, known expense saved/comment failed, and unknown dispatch. Refresh entry/month context after known success. Never automatically replay or offer a generic retry after an unknown write. Comment-only recovery, if feasible, needs fresh comment/cell checking under step-02 contracts. |

Approved edge decisions: a finite scalar zero is legitimate existing content and may be retained/replaced with numeric zero; structured new values are nonnegative decimals, while signed adjustments require custom editing under the separately approved validator. Removing every term or submitting blank formula/comment is a validation error, not deletion. Cell clearing and comment deletion are excluded. Creating the first comment when none exists is approved; empty optional input creates nothing. An unchanged component remains untouched, so changing only the comment does not rewrite/normalize a formula and changing only amounts does not update the comment. Empty edits perform no write. Cancel with a dirty draft asks Discard changes? / Keep editing; unchanged Cancel exits immediately. Internal navigation preserves unsaved Add input and Edit review Back preserves the draft; leaving/reloading the app can lose memory-only drafts. No preference or financial persistence is added.

Approved source/test layout (new capability and precise method signatures still need step-02 approval):

| Layer | Source | Mirrored tests |
|---|---|---|
| FE orchestration/presentation | apps/web/src/features/expense-edit/ (Edit screen, review and draft lifecycle); entry action in existing RecordedExpenseNote/ExpenseScreen | apps/web/test/features/expense-edit/ and affected existing expense tests |
| FE transport | apps/web/src/api/expense-edit.ts, existing central request/session mechanisms | apps/web/test/api/expense-edit.test.ts |
| Application | apps/api/src/application/expense-cell-edit.ts plus focused expression helpers and application/ports/expense-cell-edit.ts | apps/api/test/application/expense-cell-edit*.test.ts |
| HTTP | apps/api/src/api/controllers/expense-cell-edit.ts and routes/expense-cell-edit.ts | apps/api/test/api/expense-cell-edit.test.ts |
| Infrastructure | Focused native-comment read/update mechanics and approved exact replacement writer extension | apps/api/test/infrastructure/ corresponding adapter tests |
| Bootstrap | Existing runtime/composition construction, only for the approved ports | apps/api/test/bootstrap/ corresponding wiring/config tests |

Reuse generic Button/Field/TextInput/Select/TextArea/Card/Notice/Status and theme tokens. Expense parsing, latest-comment selection, formula admissibility and authority stay in application; no new UI library, generic repository abstraction or DI container. This layout proposal does not preapprove new endpoints, port signatures or provider methods.

### Step 02 — Read-only findings (2026-11-28)

Inspected bounded daily-category regions in three configured real month tabs and the existing synthetic legacy/current-month regions. Requested COMMENTS_VIEW_MODE_INCLUDED with exact ranges and partial fields, using the existing owner read-only grant. Both files returned range-anchored native comments, head/reply IDs, author.me and timestamps. No expense, comment, structure, format, credentials or cloud settings were changed. Raw source/IDs/text remain in a private scratch snapshot outside Git; fixtures below are invented.

The real sample contains 88 formulas, all accepted by the existing bounded arithmetic parser, including 9 grouped currency expressions and 7 expressions with subtraction. There are 42 formulas without references, 39 with only the familiar rate addresses and 7 with other references; no function calls were observed in this bounded sample. Recognition as currency rows is a separate, stricter check and has not been implemented. The initial regex bucket labelled malformedOrOther was only a rough classification, not a finding of malformed Google formulas; the actual parser accepted all 88. The synthetic sample contains 8 accepted formulas, a numeric zero and three text/scalar entries. The selected regions returned two real and seven synthetic comment heads; all are owner-authored with creation timestamps, single-cell anchors, no replies/resolved/deleted state. Read-only observation does not prove update success or multiple-comment/tie/reply behavior; those need synthetic tests and step 05 controlled provider writes.

Official Google references checked during execution:
- [Read comments, range filtering, insertion, own-post editing and partial comment outcomes](https://developers.google.com/workspace/sheets/api/guides/comments).
- [Native updateCommentPost requires commentId/postId/content and rejects non-author updates](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/request#UpdateCommentPostRequest).
- [CommentThread, Post creation/update timestamps, deleted state, author.me and OPEN/RESOLVED](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets#CommentThread).
- [CommentAnchor maps an anchor ID to a grid range; multiple anchors can share a cell](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/sheets#CommentAnchor).
- [batchUpdate request fields, response and collaborator limitations](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate). The documented request has no formula-validation-only/dry-run field; request validity is not a formula-evaluation guarantee. Do not probe by writing an invalid formula or creating a hidden scratch cell.
- [SUM argument semantics](https://support.google.com/docs/answer/3093669?hl=en) and [ROUND syntax/default/negative places](https://support.google.com/docs/answer/3093440?hl=en).

### Step 02 — Accepted concrete contracts (2026-11-28)

The user approved UX and source/test placement, including creating a first optional comment. The following minimum runtime design, new interfaces and ADR 008 are approved for implementation under Accepted ADR 008. Implementation/verification progress belongs in the checklist. Keep existing Add routes and operations unchanged.

#### Protected transport and wire contracts

Three same-origin, no-store, owner-protected POST routes, all using the existing Origin and X-CSRF-Token checks, closed JSON fields and a 16 KiB body bound:

| Route | Body | Result |
|---|---|---|
| /api/expenses/edit/snapshot | {date, categoryId} | 200 EditSnapshot: fixed identity, current scalar/formula/error/calculatedTotal, storageCurrency, configured currency codes, structured rows or custom source, latest-comment view, expectedVersion and availability reasons. No Google IDs/addresses beyond the formula's already visible references. |
| /api/expenses/edit/preview | {date, categoryId, expectedVersion, replacement, comment} | 200 EditPreview: original state, exact validated proposed scalar/formula and create/update/unchanged comment action, hasChanges, canSave, same snapshot version plus proposalVersion binding the exact reviewed command. No proposed converted total. |
| /api/expenses/edit | Same preview command plus proposalVersion | 201 known save, 200 unchanged, 202 ambiguous, 503 known dispatch failure. Return separate expense saved/not_saved/unchanged/unknown and comment not_requested/saved/failed/unknown. A failed optional comment never masquerades as a failed expense replacement. |

replacement is a closed union: {mode:'unchanged'}; {mode:'structured', rows:[{amount,currency}]} with 1–20 rows; or {mode:'custom', formula}. comment is a closed union: {mode:'unchanged'} or {mode:'set',text}. IDs/date/category are server-resolved; client commands never contain workbook, sheet, cell, anchor, thread or post IDs. expectedVersion/proposalVersion are opaque 43-character SHA-256 state/proposal checksums using the existing fingerprint adapter, not secrets, bearer credentials, locks or proof of physical review. Every use case independently authorizes the subject. Require both versions for writes; preview also verifies the original snapshot before returning a proposal.

Safe error mappings: invalid request/amount/comment/formula -> 400; empty target, mapping invalidity, cell/comment change, stale proposal or unsupported edit -> 409; missing year/month -> 404; denied owner/Origin/CSRF -> existing 401/403 rules; unavailable/reconnect/writes disabled -> 503. Error responses contain a fixed code and optional safe field/reason, never raw provider content or financial input. Controllers own only shape validation, delegation, explicit DTO projection and HTTP mapping.

#### Application ports and composition

- ExpenseCellEditOperations owns snapshot(subject,input), preview(subject,input), save(subject,input). Implement it in ExpenseCellEdit, separate from additive ExpenseRegistration.
- ExpenseCommentReader.read(target,accessToken) returns bounded raw exact-cell anchors/threads/head and reply IDs/plain text, authorIsCaller, timestamps/deleted/action/status. Infrastructure normalizes provider structure only; it does not select latest or decide permissions/eligibility.
- Extend the existing inward-owned ExpenseWritePlan with a mutually exclusive exact commentUpdate:{commentId,postId,content}; retain comment:string for insertion and formula:string for formula replacement. Existing Add plans are byte-for-byte equivalent. Edit supplies only application-selected native IDs. GoogleExpenseWriter mechanically emits updateCommentPost or insertComment and preserves its separate outcome/error handling; it never selects a comment.
- Reuse MappingConfigurationSource, GetExpenseContext, SheetReader, read/write SheetsCredentials and ExpenseFingerprint checksum port. A bounded Edit read composes mapping/structural/rate reads with the selected-cell/comment snapshot; original entered scalar must remain distinct from effective value. If necessary add optional enteredValue to raw SheetCell, populated mechanically, without changing existing Add interpretation.
- Add createExpenseCellEditOperations in the existing bootstrap family and an optional injected edit operation in Fastify construction/tests; default real construction wires existing credentials/readers/writer plus the new comment-reader adapter. No new setting, scope, grant, package, service/store or DI container. Missing Edit configuration must leave health/login/Add's existing availability unchanged.

#### Structured recognition and replacement policy

Only offer rows if the application can match an ordered positive/nonnegative additive expression to configured currency-term forms without reducing/merging amounts or guessing a conversion. Flatten addition while retaining order; recognize nonnegative plain decimal scalar/native terms and independently mapped per-term FX/native-storage conversions. Grouped same-currency sums can expand into ordered rows only when the conversion factor has the exact configured structural meaning. Preserve amount lexemes/term source where possible. Unary negatives, subtraction, opaque factor arithmetic, exponent notation, unknown/ambiguous currency references, excessive depth/terms and functions remain exact custom text. Neither a numeric factor nor a Google calculated total establishes the original currency.

Do not rewrite merely because recognized rows can be re-serialized. If structured rows are unchanged, emit no cell operation and preserve the original entered formula/scalar byte-for-byte. Changed rows deliberately replace the selected expression with complete grouped terms, using existing mapped FX/native-storage planning; expose the exact generated formula in review. Allow decimal zero (up to nine integer and six fractional digits) in Edit; Add's existing positive-only behavior stays unchanged. A scalar-only unchanged value remains scalar; a deliberate structured replacement may become a formula and review must show it. Empty row list/blank custom input never clears a cell.

#### Custom validation policy

Always return the exact source text for custom mode, even if its syntax is outside the permitted replacement grammar or its current calculated result is an error. Unchanged custom source is a no-op and may accompany a comment-only operation without reinterpretation. Changed source must begin with '=' and pass an application-owned full parser for the deliberately bounded grammar: decimal numbers, optional exponent literals, unary +/-, + - * /, grouping, same-workbook single-cell references, and the numeric functions SUM and ROUND. SUM accepts 1–20 numeric expression arguments; ROUND accepts one numeric expression and optional integer places in [-6,6]. No strings, ranges, array/structured references, named ranges, comparison/concatenation operators, external links, imports/network functions or other function names. Quoted configured sheet titles and optional $ references are supported; original edited text is sent exactly after validation, not reformatted.

Reference eligibility is the configured FX cells plus exact references already present in that cell's original valid arithmetic/function expression; do not introduce arbitrary new expense/total dependencies. Resolve and read each referenced existing numeric cell within a 64-reference / 20,000-total-cell request budget. Unknown original syntax is still shown, but grants no reference whitelist; the owner can correct it into the permitted grammar. Reject direct self-reference, absent/error/nonnumeric precedents, malformed grammar, excess length (8,000 characters), >2,048 tokens, depth>32, nonfinite validation intermediates and division by zero. Semantic checks use currently observed numeric precedents to catch evident errors; they are not a general Google calculation engine or an assurance against later dependency/FX changes. New dependency graphs and unsupported functions stay in Google Sheets for editing. Show a precise validation reason while retaining the draft. The review displays the current Sheets-calculated total only; the replacement's actual result is verified in Google after known saving, with any provider error reported honestly and never auto-rolled back or retried.

Synthetic examples: =(5)+(10*$F$39) gives ordered KZT/AED rows in a synthetic KZT cell with mapped AED F39; =12+13+14*F39 can also give ordered KZT/KZT/AED rows if its factors are unambiguous. =(5+10)*F39 may expand to two AED rows with the same explicit rate meaning. =(12+13)*F39-5 and =ROUND(SUM(5,10)*F39,2) use custom mode. =(100+5 is malformed and cannot save; =IMPORTDATA("example") and =SUM(A1:A9) are outside this grammar. All numbers are invented and do not come from the source workbook.

#### Latest comment and first-comment creation

Match anchors to the exact selected single-cell grid coordinate. Application considers thread head posts as comments; replies remain read-only and never become the editable latest comment. Choose the uniquely newest head createTime, retaining full timestamp precision, not updateTime or provider array order. Updating an older head never promotes it. Missing/invalid timestamps or equal newest creation times make latest selection ambiguous/read-only, rather than guessing. Non-single-cell overlapping anchors are read-only and never treated as no comment. Include OPEN and RESOLVED/deleted heads when determining that a thread exists; latest resolved/deleted/non-owner head is read-only and never falls back to an older editable head or creates a replacement thread. Only a nondeleted OPEN latest head with authorIsCaller=true and an exact anchor can be updated; keep its IDs and status/older comments/replies unchanged.

If a complete readable exact-cell snapshot contains no anchored threads, blank optional input is unchanged; nonblank text creates the first native comment using the existing insertion mechanism. Recheck absence before insertion; a newly added comment produces conflict instead of an extra comment. If reading comments fails or is incomplete, do not interpret it as absence and do not mutate. Comment set text is plain text, nonblank and <=2,048 UTF-8 bytes, retaining user content; whitespace-only replacement of an existing comment is an error, not deletion. No generated amount prefix is added to Edit text; existing Add-prefixed text is initially shown exactly, so the owner deliberately edits the whole latest comment.

#### Snapshot, recheck and outcomes

expectedVersion covers owner, configured target/year/month/layout/currency bindings, original entered scalar/formula/error and complete normalized bounded comment state: exact anchors, all thread/head/reply IDs, creation/update timestamps, content, author eligibility, deletion/action/status. Include relevant referenced/rate values in preview/proposal binding, so changing a rate invalidates the reviewed proposal; cell effective numeric totals are informational and do not alone imply a manual expense edit. Canonicalize provider ordering without losing timestamp precision. A new/deleted/resolved/replied-to/edited comment conflicts, including first-comment absence becoming presence. No client-supplied snapshot replaces fresh server reads.

Save reauthorizes, reloads mapping/credentials, re-resolves the same target, rebuilds/validates the proposal and fresh cell/comment/rate/reference versions, compares both versions, then emits only the changed formula and/or exact comment operation. Recheck again if any subsequent validation reads could have made the selected-cell snapshot stale. This still has ADR-007's final-read-to-dispatch race; no provider compare-and-swap, lock, durable idempotency or atomic formula+comment success is claimed. Successful dispatch is not blindly replayed after timeout/malformed response. Known cell success with comment failure permits a newly reviewed comment-only Edit against the fresh cell, never reusing the expense replacement. Unknown dispatch permits read/inspect/cancel only until the owner deliberately starts a fresh snapshot/review. In-flight FE actions are disabled; no offline queue or financial persistence.

TDD follows execution.md: observed behavior RED before expression/recognition/comment selection/absence handling/versioning/port mechanics/controller/client/UI changes, then minimum GREEN/refactor/rerun. Synthetic tests cover multi-thread creation-time ties, replies/resolved/deleted/uneditable cases, mixed/native FX, parse failures, zero/scalars, unchanged opaque formulas, stale target/formula/new comment, CSRF/default denial and partial/unknown no-replay outcomes. Step 05 writes require separately reviewed synthetic coordinates and before/after preservation; real data stays read-only.
