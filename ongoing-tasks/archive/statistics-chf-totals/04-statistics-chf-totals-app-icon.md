# 04 — Statistics in CHF — Package the approved app icon

## Goal

Use the approved navy icon with the centered receipt, three navy strokes and overlapping teal checkmark across the app's icon surfaces.

## Track

App branding assets and delivery checks.

## What Exists

The user approved the three-line visual. The app has a browser icon, an iPhone Home Screen icon and two sizes of manifest PNG. The sign-in screen displays the former E mark.

## What to Build

Package the approved artwork as opaque square PNGs at 180, 192 and 512 pixels. Exclude the comparison canvas from the icon files while retaining the approved artwork and palette. Point install metadata, the favicon and the sign-in logo at the replacement files. Use separate receipt asset URLs so browser requests can pick up the new artwork. Preserve existing standalone metadata and app behavior.

## Acceptance Criteria

- [ ] The approved three-line receipt appears in the packaged files and the sign-in mark uses it.
- [ ] Icon metadata references existing PNGs of the declared size. The focused delivery checks pass and the visual matches the approved artwork.
- [ ] Source assets and app install metadata contain no leftover references to the previous E icon.

## References

- [Feature architecture](feature-architecture.md)
- [Execution protocol](../../../prompts/execution.md)
