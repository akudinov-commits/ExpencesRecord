# 05 — Statistics in CHF — Publish the category selector and icon to Preview

## Goal

Make the annual CHF categories and the approved receipt icon available from the existing stable Preview.

## Track

Checked Preview delivery and hosted verification.

## What Exists

The active feature ref is already permitted to move the stable Preview. The App Testing workbook contains an existing verified synthetic annual CHF rate at Totals!B48.

## What to Build

Use the existing Preview-only Statistics Secret to bind the annual category rate to the existing synthetic cell. Preserve the existing totals and category mappings. Push the feature through Foundation without editing either workbook. Verify the exact Vercel source commit, the app's health and authorization, annual CHF and monthly KZT categories, and the deployed favicon and install artwork.

## Acceptance Criteria

- [ ] The checked feature commit completes the GitHub check and Preview jobs and the stable Preview serves its READY deployment.
- [ ] Read-only checks match the annual CHF amounts to existing synthetic totals and the annual rate. The monthly and Over time behavior continues to work.
- [ ] The served HTML and manifest point to the new assets, and the PNGs match the checked artwork. Record any unperformed physical device check.

## References

- [Feature architecture](feature-architecture.md)
- [Foundation workflow](../../../.github/workflows/foundation.yml)
- [Execution protocol](../../../prompts/execution.md)
