# App navigation — Architecture Overview

## 1. Pipeline / Integration
Status: implemented by Terra and accepted by Sol after observed TDD, local 898-test implementation checks and actual-React browser/independent review. Preview and Production were explicitly authorized on 2026-11-29. Main merge `c65f7d7` passed actual GitHub full checks and is live at https://expences-record.vercel.app after exact deployment/asset, read-only access, security and privacy verification. The test Preview alias remains unchanged. Home returns to the existing Add entry as selected by the user. Signed-in screen → common toolbar → Home or options menu → Settings / existing Sign out action. Release signoff is recorded separately from unreported detailed physical-phone observations; all four steps are complete and records remain for human review. Existing app authentication, API client and backend policy remain in place.

Agreed navigation direction:
```text
Home           ExpencesRecord           ⋯
                                        Settings
                                        ─────────
                                        Sign out

Add an expense / Review / Edit / Settings
```
Home returns to the existing Add entry, as explicitly selected by the user. It remains visible on that screen as the current destination. The menu has no speculative disabled future items. Settings is the existing appearance page with consistent naming; preferred categories/currencies remain a later feature.

## 2. Component Diagram
| Component | Responsibility | Plan |
|---|---|---|
| Existing App/auth client | Verified signed-in state, logout request and feedback | Reuse; auth remains outside generic navigation |
| Shared navigation presentation | Home/options buttons, actions, focus and dismissal | New reusable UI component using existing tokens/primitives |
| Existing expense/Edit orchestration | Current screen, drafts, busy state, discard/recovery and return target | Minimal approved frontend integration |
| Existing appearance setting | Light/dark selection and device-local persistence | Reuse under Settings |
| Existing typed client/API/application/infra | Expense/auth transports and authoritative policy | No change |

Frontend ownership: App renders one generic AppNavigation with presentation/action callbacks and busy/current-destination state, and retains logout with synchronous ref-backed locks/status. ExpenseScreen exposes a narrow ExpenseNavigation ref (home/settings), reports busy/current destination, retains appearance/Add state and keeps Edit mounted through Settings. Edit exposes a narrow guarded Home intent and retains its dirty/recovery state. Generic UI performs no auth calls, draft resets or expense policy. Navigation and draft-mutation locks remain distinct so changing a draft during preview can still invalidate an obsolete response. No new routing library, service, port to the backend or database.

## 3. Data Flow
- **Home:** request entry navigation; preserve an Add draft or use existing Edit discard protection. Keep task-specific Back distinct: Back returns to the previous draft/review stage; Home returns to entry.
- **Settings:** request the current appearance page through the menu. Preserve in-memory expense/edit drafts and return context where safe; do not remount/reset active workflows merely to change appearance.
- **Sign out:** invoke the existing App-owned auth action and its loading/failure handling from the menu. Do not expose a permanent top-level Sign out button.
- **Busy/recovery:** while saving or another operation locks a workflow, visible navigation cannot interrupt it or permit duplicate dispatch. Keep unknown outcomes and pending comment recovery reachable; navigation does not retry writes or silently discard recovery contexts.
- **Accessibility:** named Home/options controls, expanded state, keyboard/touch activation, Escape/outside dismissal, focus return and destination heading focus. One toolbar on each signed-in view; no duplicate gear or competing Sign out action.

## 4. Data Stores Summary
| Store | Data | Change |
|---|---|---|
| Existing React memory | Menu/screen state, unsaved financial drafts and recovery | Reuse and preserve; no persistence added |
| Existing device-local appearance setting | Light/dark enum | Reuse |
| Existing server session/Google workbook | Authentication and financial source | Unchanged; no scaffold access |

## 5. Extension Points
Menu items can later be added through an explicit approved action contract; this feature renders only Settings and Sign out. Reuse navigation on future signed-in pages without coupling generic UI to an expense/client/auth SDK. A separate dashboard or preferences feature needs its own agreed behavior.

## 6. Security & Isolation
Existing authentication/authorization, Origin/CSRF, financial/formula validation and no-automatic-retry rules remain authoritative. Hiding Sign out in a menu does not change session expiry or server protection. No financial drafts/tokens/comments enter localStorage, URLs, analytics or logs. Source/UI tests use synthetic data; no real spreadsheet writes or secret/configuration changes. Feature publication/main merge/Production require their own existing approval gates. Apply Sol/Terra model roles only to Codex, per the user's explicit instruction; other assistants retain their own role workflows.
