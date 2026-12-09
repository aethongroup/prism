# PRISM V79 — Three-Way Color Tint Controls

## Implemented
- Added per-clip color tint controls for Shadows, Midtones, and Highlights.
- Each range has an independent color picker and mix-strength slider.
- Applied blend-based tint overlays in the shared canvas render path, so preview and canvas-based export use the same treatment.
- Added neutral defaults for legacy clips and included all controls in the existing FX copy/paste path through the clip FX object.
- Reset Effects now clears the three-way tint controls.
- Bumped service-worker cache namespace to `prism-static-v91`.
- Kept root and deployed HTML synchronized.

## Scope note
- V79 implements three independent blend-based color tint layers. It does not yet perform luminance-isolated color-wheel grading, .cube LUT import, or a calibrated scopes pipeline. Those require a dedicated pixel-processing/LUT stage and performance validation.
- Browser runtime and Android device validation are not claimed.
