# 04 — Release — Verify Preview and publish 2.0.0

## Goal

Verify the checked release on the stable Preview and publish 2.0.0 to Production through existing release controls.

## Track

Delivery and iPhone verification.

## What Exists

- The Foundation checks and strict branch guard control the stable owner-only Preview alias.
- Production is promoted separately from checked main and uses the real expense workbook under the existing household configuration.
- The test workbook already contains synthetic CHF bindings for selected months and a separate annual CHF headline.

## What to Build

- Run the full project check after the behavior steps. Under Preview approval, check the exact revision and use the existing test bindings to verify both currencies and partial months.
- Review chart, rounding and About on iPhone and record reported device results separately from automated checks.
- Under release approval, merge/check main and publish from the checked revision. Supply and verify the actual Production publication date with the version and release note. Verify live flows read-only and follow the existing branch cleanup and archive rules.

## Acceptance Criteria

- [ ] The final project check and actual Preview CI pass for the reviewed revision, and the stable Preview serves that code from the isolated test workbook.
- [ ] Preview verifies the annual CHF chart and headline, representative two-decimal displays, both currency choices and About, including the pending publication state if applicable.
- [ ] iPhone review results for the chart, formatting and About are recorded before Production promotion.
- [ ] Checked main and the verified Production deployment identify the same source, with About showing 2.0.0, its actual publication date and the two-sentence release summary.
- [ ] Read-only Production checks confirm the chart and existing protection. No workbook edits are used for release verification.
- [ ] Merged-branch cleanup and archival follow the repository lifecycle and retain delivery evidence in the checklist.

## References

- [Branch lifecycle](../../docs/methodology/task-workflow.md#branch-lifecycle)
- [Production release guide](../../docs/production-and-iphone.md)
- [Execution protocol](../../prompts/execution.md)
