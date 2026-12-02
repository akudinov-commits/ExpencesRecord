# 02 — Statistics in CHF — Publish and verify Preview

## Goal

Publish the CHF Statistics feature to the existing stable Preview for iPhone review.

## Track

Preview delivery and hosted verification.

## What Exists

The Foundation pipeline checks and deploys feature branches. The stable Preview uses the separate App Testing workbook. The existing alias guard allows the previous feature branch.

## What to Build

- Rotate the exact branch permission through failing-first tests. Preserve the alias, deployment URL checks and health check.
- Verify the isolated workbook source for a monthly CHF total and annual CHF display. Add CHF formulas only in verified empty cells of the isolated synthetic workbook if needed. Bind those test totals through private Preview configuration. Keep real-workbook data and Production bindings out of Preview.
- Push the feature through the checked pipeline and verify the exact READY deployment, health, access protection and hosted monthly and annual Statistics. Return the stable Preview URL and tested period.

## Acceptance Criteria

- [ ] The alias test permits this feature ref and denies the retired ref.
- [ ] GitHub checks pass and the stable Preview serves the checked commit.
- [ ] The isolated source and hosted inspection verify CHF alongside KZT and confirm that charts remain in KZT. Record missing fixture coverage or unperformed manual checks explicitly.

## References

- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../../prompts/execution.md)
- [Foundation workflow](../../../.github/workflows/foundation.yml)
