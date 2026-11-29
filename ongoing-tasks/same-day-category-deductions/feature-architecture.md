# Same-day category deductions — Architecture Overview

## 1. Pipeline / Integration
Status: steps 01–05 are accepted under ADR 009. The integrated repository check, synthetic browser verification and four-cell Google Sheets test passed. Checked Preview commit `7369645` is live for owner phone review. An optional Deduct category control adds a live reference to the existing Add/Edit workflow.

```text
Selected date/category + amounts + optional deduction category
  -> protected server read/preview
  -> application resolves same-day cells, validates links/units and builds proposal
  -> UI shows referenced amount/current and proposed formula; deliberate review
  -> protected save independently authorizes/rechecks
  -> mechanical writer updates only the selected cell
  -> Sheets recalculates linked total and existing aggregates
```

The referenced category is not opened or written automatically. It may be filled or edited later using normal Add/Edit. The link subtracts its entire daily cell, including previous and future same-day entries, not just one receipt component.

## 2. Component Diagram
| Component | Responsibility | Change |
|---|---|---|
| Existing shared controls/tokens/navigation | Labels, selection, compact amount note, disclosure, Back/review and themes | Reuse |
| Add/Edit orchestration and typed clients | Deduction selection, read states, draft invalidation and reviewed intent | Extend within existing FE boundaries |
| Existing HTTP controllers/contracts | Validate closed transport input, pass verified identity, delegate and map results | Proposed extension, detailed in step 02 |
| Application use cases/formula helpers/ports | Mapping, allowed references, dependency safety, currency compatibility, link recognition, exact proposal and stale checks | Proposed extension, detailed in step 02 |
| Existing bounded reader/writer/comment adapters | Read requested raw cells; execute the exact selected-cell plan; preserve separate comment outcomes | Reuse; any necessary capability change requires step-02 design |
| Existing bootstrap/configuration | Inject validated mappings and concrete adapters | Reuse; no new environment setting selected |

No new service, database, hidden metadata, sheet layout, DI framework or dependency. FE sends category intent, never an authoritative Google address/formula/FX calculation. Controller and infrastructure contain no deduction policy.

## 3. Data Flow
### Inbound / read
The configured owner selects a date and primary category, then optionally another category from that same mapped day. Resolve all workbook/tab/row/column and storage-currency bindings server-side. Show the deduction category's current amount with its storage currency on Add and Edit; preserve numeric zero, distinguish blank from zero, and expose unavailable/error/loading explicitly. Never show a previous selection's amount after a date/category change. Actual bounded dependency reads and DTO/port signatures need step-02 agreement; do not invent a new endpoint during scaffolding.

### Processing / formula policy
Preserve old arithmetic/grouping and complete FX terms. In equal-storage-currency cases, the new link subtracts the referenced cell directly; different storage currencies require explicit configured rate directions around the referenced value, not around the entire unrelated source expression. Sheets remains calculation authority.

One managed same-day deduction is supported. Recognize safe existing links, including inspected legacy patterns, by parsed semantic meaning rather than substring matching. Repeated Add entries preserve an existing link without subtracting it again; omitting a new choice must not erase it. Edit can add/change/remove a recognized link while preserving amounts and comments. Unknown/ambiguous or multi-link custom formulas retain exact custom editing; do not remove guessed fragments or claim they have a safely manageable link. Step 02 agrees grammar, bounds, reference canonicalization and unsupported-state handling.

Reject self-reference, unconfigured targets and provable cycles; an unresolved dependency must not be declared safe. The supported dependency graph/read budget and conservative fallback for functions/indirect or external dependencies need explicit design. Manual future sheet edits can change dependencies after the application's checks; no protection against all future external edits is promised. Agree negative-net-result warnings and missing/error/FX cases before coding; never silently clamp totals or invent a rate.

### Serving / saving
Review shows referenced category, current amount/currency/state, complete existing and proposed primary-cell formulas, and the normal optional comment. A new/changed/removed link always requires deliberate review; retain the existing no-link fast path and Add/Edit outcome rules. The read amount is an observation that can change; a live deduction is not frozen to it. Independently resolve/authorize/recheck source and agreed relevant reference/dependency state before saving; changed reviewed state requires renewed review. Existing final-read/commit race and unknown-outcome/no-automatic-retry limits remain.

Save changes only the primary cell and its deliberately requested existing comment operation. Do not mutate or annotate the referenced category. Existing monthly/annual formulas recalculate without repair or structure changes.

## 4. Data Stores Summary
| Store | Purpose | Change |
|---|---|---|
| Existing annual Google workbook | Primary expense formula and existing same-day referenced category | One reviewed primary-cell change; no new rows/tabs/metadata |
| Existing isolated test workbook | Synthetic deduction, FX, dependency and aggregate fixtures | Only concrete separately approved controlled setup |
| Existing private server configuration | Owner, grants and date/category/currency mappings | Reuse; December activation is separate |
| Frontend memory | Selection, read observation, drafts, review and recovery | No financial preference/draft persistence |

## 5. Extension Points
Use existing Add/Edit clients, use cases and bounded provider ports. A later feature may consider more deductions or cross-date references; neither is implied here. Preserve exact custom editing and existing comments, stack handling, past dates, navigation and mobile-only preferences scope. Any ADR/contract extension is agreed in step 02 rather than inferred from this high-level scaffold.

## 6. Security & Isolation
Existing owner authentication/application authorization, encrypted cookies, Origin/CSRF, no-store and privacy rules apply to every new/extended read/preview/save path. No arbitrary provider addresses, workbook IDs, URLs or formulas are trusted as deduction intent. No direct browser Google access or private settings in client assets/logs. Keep real discovery read-only and test data synthetic; provider writes, credential uploads, publication and releases require existing explicit gates. Apply the user's Sol/Terra workflow only to Codex; shared assistant rules remain unchanged.

### Step 01 — Concrete interaction within approved scope

Retain current Apple-inspired/teal controls, light/dark themes, date/category ordering, small daily/monthly notes, amount stack, comments and Home/Settings. Place the optional selector after amount/currency/stack and before Comment; do not add a screen or navigate to the referenced category.

Synthetic example, not real financial data:
```text
Category             Supermarket
Amount               100         Currency AED
+ Add amount
Deduct category (optional)        Alcohol
Already recorded: 20.00 AED on this date
Deducts this category's whole daily total; later changes update automatically.
Comment (optional)
Submit
```

| State | Presentation / interaction |
|---|---|
| No link | Selector shows None; no misleading deducted amount. Existing no-link fast save remains subject to current conditions. |
| Nonzero or zero reference | Small note shows the actual finite recorded value and its storage currency, including 0.00. It does not imply the currency matches the entry currency. |
| Empty reference | Show No expense recorded yet. The live link can be created and will begin deducting after a normal later entry. Do not label an empty cell as recorded zero. |
| Loading / unavailable / nonnumeric error | Show an explicit status; never reuse another selection's amount. Unavailable safety state prevents a new/changed link save, while ordinary no-link behaviour remains available. |
| Existing recognized link during Add | Preselect/display it and preserve it while adding amounts; changes/removal belong to Edit. Do not add its reference a second time. |
| Edit | Fixed date/primary category, existing amount/comment drafts and current original total remain visible. Show None/current recognized link and allow deliberate set/change/remove, including a deduction-only edit. |
| Unsupported/custom source | Show that deductions require custom formula editing; preserve exact source and existing custom editing. Do not guess a selectable link or silently strip references. |
| Selection change | Clear old observation immediately, invalidate pending reads/review, and accept a response only for its exact current date/category selection. The primary category is never a choice. |
| Review | Show current and proposed formula, referenced category and its fresh amount/currency or empty status, plus the existing comment. New/change/remove always needs review with Back; no reference-cell write occurs. |

The whole-day explanation is material: this is not a per-receipt split. Both previous and future same-day referenced entries affect the primary cell. Ordinary Add's optional new comment and Edit's latest/first-comment policy remain unchanged; Settings/Back preserve in-memory drafts, busy locks and unknown-outcome recovery remain authoritative.

### Step 02 — Proposed contracts and safety policy

This design was explicitly accepted before implementation; the interface descriptions below are specifications, not completion claims. Existing closed input validators and FE parsers must change together; there is no actual shared-contract package to introduce. Existing API/application and FE wire types stay in their current separate files.

#### Wire and composition
- Reuse GET /api/expense-context?date=YYYY-MM-DD and existing Add/Edit snapshot/preview/save endpoints; introduce no endpoint, service, store, dependency, environment setting or infrastructure port.
- Extend existing expense-context category observations with optional deduction classification: `deduction: { state: 'none' } | { state: 'linked'; categoryId: string } | { state: 'custom' }`. Classification is application-owned and reuses the already-read same-day row. Existing recordedExpense supplies the selected reference's current amount/currency/date; retain its empty/unavailable/null-amount distinctions.
- Add command gains optional `deductionCategoryId: string`. Omission preserves original content and any recognized link. A supplied ID requests one new link; if the same link already exists it is reused, while a different existing link is rejected with an instruction to use Edit. Old commands without this field remain valid.
- Add preview gains a server-generated optional `deduction` observation containing state, referenced category ID/label/date, storage currency and `{ status: 'recorded'; amount: number } | { status: 'empty' } | { status: 'unavailable' }`. A new link adds warning `deduction_changed`; reviewed save requires `acknowledgeDeduction: true` just as existing warning acknowledgments work. The checksum/acknowledgment does not prove a human saw a screen.
- Edit snapshot gains optional current deduction classification/observation; its structured rows describe the losslessly recognized base amount terms without the managed subtraction. Pass the existing expense context to the mounted Edit view for same-day choice labels/amounts, refreshing normally where needed; server preview always supplies the authoritative fresh observation.
- Edit command gains optional `deduction: { mode: 'set'; categoryId: string } | { mode: 'remove' }`. Omission preserves a recognized link for unchanged/structured replacements. Combine a managed set/remove only with unchanged/structured replacement; combining it with custom formula text is invalid. Custom replacement stays exact complete text under existing validation, rather than silently appending a hidden link.
- Edit preview gains the proposed deduction observation, and existing hasChanges/canSave/proposalVersion cover link-only changes. Every Edit save already requires review. FE validates date/category identity, unions, finite amounts, labels/currency and response bounds; missing new optional fields from an old server do not become proof of a manageable source.
- Reuse existing ExpenseWriter and SheetReader; fresh reads and formula/dependency policy are entirely application-owned. Controllers validate/map transport only; infrastructure reads/writes only the application's exact targets. Source paths: application helper(s) beside expense-formula.ts/edit-expression.ts; application ports/types, registration/Edit/context use cases; existing controllers; FE clients and Add/Edit orchestration/tests. No direct browser formula parsing or FX authority.

#### Recognition and expression preservation
- Use bounded parsed arithmetic/reference structure, canonicalizing relative/absolute and explicitly quoted same-sheet references to the same cell identity. Do not use regex/substrings as the safety or removal decision.
- Recognize a managed link only when exactly one additive negative term has the semantic shape of a mapped same-day category's whole cell converted into the primary cell's storage currency. Amount-base references must be configured FX cells; multiple category occurrences, multiple links, nonlinear/group-scaled deductions, ambiguous currency shapes and unsupported syntax remain custom for managed controls.
- Preserve source text/grouping wherever not deliberately changed. Remove/change only a proven managed term; preserve the base meaning and nonmanaged amounts/FX. Structured editing is offered only when existing amount/currency recognition also succeeds on that base; otherwise the exact custom editor remains available.
- Synthetic same-unit example: `=100-N12` is recognized; adding 25 produces an equivalent grouped base-plus-25 minus N12 exactly once. Removing the link retains 100 and 25. `=(100-N12)*F39` is not assumed equivalent to `=100*F39-N12`; the units and grouping must match the configured conversion before it can be managed.
- Convert the referenced cell's storage value to the primary storage currency with the same explicit configured rate directions used for amount terms. Never multiply the already-converted primary expression by FX again. Require finite positive configured rates; never infer a currency from a displayed number or invent a rate.

#### Dependency and data policy
- Managed operations validate the prospective primary formula plus all reachable dependencies using existing bounded reads. Allowed nodes are configured category cells for this selected day and explicitly configured FX cells; cross-day/unconfigured/external references are not promoted into managed links.
- Reuse the existing bounded arithmetic/reference/SUM/ROUND grammar for dependency extraction; configured rate cells are not blindly trusted leaves if they contain formulas. Follow supported rate/category formula dependencies, detect self-reference and cycles by recursion stack, and reject unsupported functions/indirect references, unresolved nodes, duplicated provider cells, failed reads or errors. Do not claim global cycle protection for arbitrary manually edited sheets.
- Budgets: at most 200 distinct reachable cells and 64 dependency levels, existing per-formula 8,000 characters/2,048 tokens/32 parse-depth/64 references and at most 20,000 provider cells across the operation. Exceeding a bound fails closed before a managed write; reuse cached observations within the operation without relaxing provider-coordinate validation.
- True blank category cells are valid zero-valued precedents for formula validation, while UI continues to show empty. Finite recorded zero is data. Nonnumeric/error categories and blank/nonpositive/nonnumeric FX cells block managed changes rather than coercing to zero. Ordinary unchanged custom/comment behaviour remains as currently defined.
- Negative net values are allowed; never clamp or silently reject a legitimate whole-day subtraction. Explain that deductions can make the result negative, and show a warning for an actually observed negative current total. Do not claim an exact proposed converted total computed by the FE or a Google dry run.

#### Review binding and backward compatibility
- For Add, expectedVersion includes normalized deduction intent, source/mapping/rate state and ordered reachable dependency state (formula/scalar/error/effective amount). Fresh save recomputes this and rejects changed reviewed state. New-link warning acknowledgment is required. Comment-only recovery never creates/modifies a deduction.
- For Edit, retain original source/mapping/comment expectedVersion semantics and include exact proposed link, observed reference/dependency formulas/scalars/errors/amounts and rates in proposalVersion. A fresh preview can show a newer reference amount; a changed proposal between review and save requires renewed review. Keep final source/comment recheck and separate comment outcomes.
- When preserving or modifying a recognized managed link, apply this managed dependency policy; legacy no-link Add and existing exact custom editing retain their established behaviour. Omitted deduction fields preserve a link for Add and unchanged/structured Edit replacements. An explicit custom replacement replaces the complete formula under existing validation/review, including deliberate link removal; never restore a hidden deduction to custom text. Managed mutation of unknown/multi-link custom source is rejected; unchanged source/comment operations do not normalize it.
- Add errors `invalid_deduction`, `unsupported_deduction` and `deduction_changed` as explicit mapped/validated results (400 for invalid shape/selection, 409 for unsafe/changed link or dependency); existing cell_changed/proposal_changed remain stale-review responses. Clear UI text requests review or custom editing without leaking provider targets.
- Save only the primary expense cell and its intentionally requested existing native-comment operation. No reference-cell update, transaction receipt/metadata, new retry or distributed-lock promise. ADR 007's final-read/dispatch race remains, including manual changes to a referenced cell or its dependencies after the final check.

Implementation follows accepted ADR 009; step 05 exact live test fixtures and step 06 publication/release retain their separate concrete gates.
