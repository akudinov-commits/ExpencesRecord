# Local API reference

Run `npm ci` with the pinned Node and npm versions, then run `npm run docs:api` and open <http://127.0.0.1:4178>. Use the selector to switch between the application and local Google setup definitions. Stop the server with Ctrl+C.

The viewer binds to loopback, serves only its listed assets and definitions, disables Try it out and external validation, and is not part of the deployed application. The contracts and examples are private developer documentation; do not enter credentials or financial data.

## Changing an endpoint

1. Choose the [app contract](openapi.yaml) or [local operator contract](google-setup.openapi.yaml) by server. Both have a Google callback. Before writing tests or programming, describe the new or changed operation, or remove a retiring operation. Include authentication, inputs, side effects, success and failure responses, and synthetic examples. Review the diff and run `npm run docs:validate`. Record the server, method/path, definition change and successful command in the feature checklist.
2. Write and run a focused failing behavior test. Record the observed failure. Implement the smallest change that passes, refactor, then rerun. Include a synthetic response fixture for the affected operation.
3. Run `npm run check:api` and `npm run check`. Reviewers inspect the recorded order. The standalone validation command allows the proposed contract to lead the code while the combined gate expects registered routes and documentation to agree.

For example, when adding a query option to GET /api/expense-statistics, document the accepted values, default and invalid-input result. Validate the YAML first. Next show a failing request test for the new option, implement the change and verify the response against the contract.

## What the checks cover

Both definitions target OpenAPI 3.2.1. Use local references and synthetic media examples. The checks validate document structure, references and examples, compare methods and paths in both directions for each server and check selected Fastify responses against their documented status, media type and schema. Fixtures exercise success, authentication failures and selected recovery paths. Review request restrictions, security, exceptional provider outcomes and test coverage manually. Keep hosted rewrites and local setup separate.
