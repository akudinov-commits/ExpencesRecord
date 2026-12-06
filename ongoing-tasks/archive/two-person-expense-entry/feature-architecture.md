# Two-person expense entry — Feature architecture

The implementation design is recorded in [ADR 011](../../../adr/011-two-person-expense-entry.md). This scaffold records the agreed behavior and the decisions to verify before execution.

## 1. Pipeline / Integration

1. Each person signs in through the same app URL. The backend verifies the Google identity and authorizes it against the configured pair of stable Google subjects.
2. The app uses the existing protected entry, Edit and statistics flows. For Sheet requests, the backend uses the workbook owner's own server-side credential regardless of which authorized person is signed in.
3. A save uses the existing version and final read checks. When a check finds a change, the app obtains a fresh protected view of the selected cell and displays it with the retained draft.

## 2. Component Diagram

~~~mermaid
flowchart LR
    Phones["Two iPhones · existing PWA"] --> API["Existing Fastify API on Vercel"]
    API --> UseCases["Application · two-account access and save review"]
    UseCases --> Adapters["Existing Google identity and Sheets adapters"]
    Adapters --> OAuth["New External OAuth client"]
    Adapters --> Workbook["Existing workbook · owner grant"]
    Config["Existing private Vercel configuration"] --> API
~~~

## 3. Data Flow

### 3.1 Inbound

Google sign-in yields a verified subject. The browser receives the existing encrypted session cookie after authorization. The application distinguishes allowed app subjects from the single expected subject of the Sheets credential.

### 3.2 Processing

An Add or Edit save is bound to the version the user saw. The single-amount shortcut can save directly only if the cell was shown as empty and is still empty and otherwise eligible. Application code checks the latest cell through the Sheets reader before issuing the write. The comparison includes formulas or plain values and retains relevant existing version and validation checks for dependencies and comments.

When a conflict is detected, the UI keeps the draft in memory and shows the latest calculated amount and formula or plain value. Add rebuilds the proposal on the newly reviewed cell. Edit uses the latest snapshot as the basis for reapplying changes, with explicit review before recording a replacement. Each confirmation is checked against the version displayed by that review. An unknown write outcome remains subject to the existing inspect-before-retrying flow.

### 3.3 Serving

Existing protected responses carry the selected-cell amount and formula for Add/Edit review and the shared workbook totals for statistics. Use existing routes and response shapes where they satisfy these behaviors. Confirm any contract changes before implementing them.

## 4. Data Stores Summary

| Existing store | Contents |
|---|---|
| Google Sheets | Shared expenses, workbook formulas, totals and comments |
| Private environment configuration | OAuth settings, allowed stable subjects and separate owner Sheets credentials |
| Browser | Session cookie, device-local preferences and in-memory drafts |

## 5. Extension Points

Application code owns authorization and decisions about cell conflicts or writes. Fastify controllers map requests and responses. Google adapters verify identities and carry out reads and writes as directed. Bootstrap validates and injects configuration. The frontend uses the existing API clients and Add/Edit review components.

## 6. Security & Isolation

- Keep Google code flow, PKCE, state, nonce, cookies, same-origin checks and CSRF protection. Check account authorization on session use and relevant application use cases.
- Confirm both identities through a controlled setup that verifies Google subjects. The wife's sign-in requests identity only. Credentials and the authorized subjects are private configuration.
- Validate Sheets credentials against the owner's subject. Production and Preview keep separate configuration and workbook mappings. Test writes use only approved fixtures in the test workbook.
- Register exact, environment-specific redirect URIs. Treat the Production switch and rollback as tracked release steps.
- The final read detects changes made before that read, including manual edits in Sheets. A write that lands between the read and this app's write may still be overwritten. The owner accepted this trade-off for two people.
