# PRISM V80 — 3D LUT Import

## Implemented
- Added `.cube` 3D LUT import with `LUT_3D_SIZE`, `DOMAIN_MIN`, and `DOMAIN_MAX` parsing.
- Validates grid sizes (2–64), domain values, and exact RGB row counts.
- Applies LUTs using trilinear interpolation in the shared clip rendering path.
- Added per-clip LUT enable/disable, strength, and remove controls.
- LUT settings are stored in the existing clip FX object and therefore follow the existing project save and FX copy/paste behavior.
- Added a bounded processing canvas (maximum 1024 px on the longest side) to limit CPU and memory use in preview and canvas-based export.
- Bumped service-worker cache namespace to `prism-static-v92`.
- Kept root and deployed HTML synchronized.

## Limitations
- LUT processing is CPU-based Canvas 2D and is capped at 1024 px on the longest side; this can soften high-resolution footage and increase export time.
- Browser runtime, real-world .cube vendor compatibility, and Android device performance have not been validated in a browser/device session.
