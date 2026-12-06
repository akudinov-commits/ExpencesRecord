# 03 — About — Version and publication information

## Goal

Make the installed app’s semantic version, Production publication date and two-sentence release summary visible in a small About view.

## Track

Frontend navigation and release metadata.

## What Exists

- `apps/web/src/app/App.tsx` and `apps/web/src/ui/AppNavigation.tsx` control signed-in screens and the ⋯ menu.
- The signed-out screen links to the separate public About, Privacy and Terms pages used for Google OAuth.
- Production already uses a checked deployment with a distinct promotion step.

## What to Build

- Add About directly below Sign out, using the existing screen and navigation components.
- Start with public app version 2.0.0. Store the version and summary in one repo source. Follow semantic versioning for future releases: major for incompatible changes, minor for backward-compatible features and patch for backward-compatible fixes.
- Read the optional public build value `VITE_RELEASE_PUBLISHED_ON` in ISO calendar-date form (`YYYY-MM-DD`) and render a validated date in About. Show “Publication pending” when no valid date is supplied.
- Use the agreed release summary below.

> The yearly spending chart now shows monthly totals in KZT or CHF. Statistics and expense screens display amounts to two decimal places while preserving the precision of saved values.

## Publication procedure

The version and summary live in one frontend release record. Preview and ordinary local builds omit the date. During the authorized Production rollout, supply the intended promotion date in Asia/Qyzylorda as a build-only value for that deployment using Vercel's `--build-env VITE_RELEASE_PUBLISHED_ON=YYYY-MM-DD` flag. Build as a staged Production deployment, verify the candidate and date, then promote within that calendar date. If verification runs past midnight, stage a new candidate with the new date before promoting. Verify the actual Production publication date after promotion. A redeployment of the same published version keeps its original publication date.

## Acceptance Criteria

- [ ] Navigation tests find About immediately below Sign out and verify it opens and closes using existing navigation without signing out.
- [ ] About displays 2.0.0 and the two release sentences. Tests verify the Production date and the unpublished Preview state.
- [ ] Existing menu actions, focus behavior and signed-out legal links continue to work.
- [ ] Focused RED → GREEN → refactor evidence is recorded in checklist Notes.

## References

- [Vercel and portability ADR](../../adr/004-vercel-and-portability.md)
- [Production release guide](../../docs/production-and-iphone.md)
- [Execution protocol](../../prompts/execution.md)
