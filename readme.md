# ExpencesRecord

ExpencesRecord is a private iPhone app for recording everyday expenses in an existing Google Sheets workbook. Open it from the Home Screen, sign in with an approved household Google account, and pick a date, category and currency. For example, you can add several amounts in AED to Supermarket for the same day, attach a comment, and deduct that day’s Alcohol category through a live spreadsheet formula. You can also review and edit an existing cell. Month view shows a read-only monthly grid with favorite categories, frozen dates, headers and monthly totals. Double-tap a cell to reveal the Add shortcut for that date and category.

Google Sheets stores the expenses and calculates FX conversions and totals. On mobile, Settings remembers favorite categories, favorite currencies and how the Category and Currency fields should start. Choose Remember last used, Always start with one configured choice, or Ask each time. Favorites order the available choices. Those choices stay in the current app’s browser storage on the phone. Separate browser or Home Screen installations can have separate settings.

[Open Production](https://expences-record.vercel.app) · [Open test Preview](https://expences-record-auth-preview.vercel.app) · [iPhone setup](docs/production-and-iphone.md)

## Tech stack

| Area | Technology |
| --- | --- |
| Web app | React, strict TypeScript, Vite, shared UI components and design tokens |
| Backend | Node.js 24 and Fastify, with separate HTTP, application and infrastructure layers |
| Sign-in | Google OAuth and a seven-day encrypted session cookie |
| Expense storage | Google Sheets API with separately authorized owner access |
| Hosting and delivery | Vercel for the web app and Node API, GitHub Actions for repository checks and Preview delivery |
| Quality checks | Vitest, Testing Library, TypeScript, ESLint and dependency-cruiser |

## API reference
Browse both contracts locally with `npm run docs:api`. Follow the [contract-first workflow](docs/api/README.md) before changing an endpoint.

## Repo map

| Path | What to look for |
| --- | --- |
| `apps/web/src` | React app, expense and Settings features, shared controls, and typed HTTP clients |
| `apps/web/test` | Frontend interaction and API-client tests |
| `apps/api/src/api` | Fastify routes and controllers that validate HTTP input and call application use cases |
| `apps/api/src/application` | Owner authorization, workbook mapping, expense and formula rules, and application-owned ports |
| `apps/api/src/infrastructure` | Google identity, Sheets I/O and session adapters |
| `apps/api/src/bootstrap` | Validated configuration and wiring for the API |
| `apps/api/test`, `tests/architecture`, `tests/delivery` | Backend tests, layer-boundary tests and delivery checks |
| `api/index.ts`, `vercel.json`, `.github/workflows/foundation.yml` | Vercel entry point, hosting configuration and GitHub workflow |
| `adr/`, `docs/`, `ongoing-tasks/` | Architecture decisions, operator guides and feature checklists with verification evidence |

[System architecture](docs/architecture/overview.md) · [Architecture decisions](adr/readme.md) · [Design system](docs/design-system.md) · [Feature checklists](ongoing-tasks/readme.md)

## Run locally

Use Node **24.22.3**, npm **11.19.1** and PowerShell 7 for the bootstrap-verifier regression tests. Run the commands from the repository root.

```sh
npm ci
npm run check
```

Set up the local Google OAuth client and owner authorization to use the signed-in app, then run `npm run dev:api` and `npm run dev:web` in separate terminals. Vite serves the app at `http://localhost:5173` and forwards API requests to the local Fastify server. Keep credentials in the ignored server-side `.env`. [Google setup](docs/google-setup.md) · [Spreadsheet mapping](docs/spreadsheet-mapping.md) · [Expense registration](docs/expense-registration.md)

`npm run check` runs type checking, lint, tests, import-boundary checks and both builds. `npm run build` writes the web and backend output to `apps/web/dist` and `apps/api/dist`.

## Deployment

```mermaid
flowchart LR
    Feature["Feature branch"] --> FeatureChecks["GitHub checks"]
    FeatureChecks --> Preview["Vercel Preview"]
    Preview --> TestWorkbook["Test workbook"]
    Preview --> Merge["Reviewed and approved merge"]
    Merge --> Main["main"]
    Main --> MainChecks["GitHub checks"]
    MainChecks --> Release["Approved manual release"]
    Release --> Production["Vercel Production"]
    Production --> RealWorkbook["Real expense workbook"]
```

When Preview delivery is enabled, the Foundation workflow deploys a checked feature commit and verifies health. A branch guard controls which checked deployment can move the stable Preview link. Production uses a separate, deliberate Vercel CLI release from checked `main`. Pushing to `main` runs checks. [Foundation workflow](.github/workflows/foundation.yml) · [Production release guide](docs/production-and-iphone.md)

## Contribute

Use one short-lived branch per feature and record the plan and verification in its checklist. Behavior changes use observed RED, GREEN and refactor checks. See the project rules and workflow for the review, release and branch cleanup steps. [Project rules](CLAUDE.md) · [AI workflow](ai-workflow.md) · [Branch lifecycle](docs/methodology/task-workflow.md#branch-lifecycle)
