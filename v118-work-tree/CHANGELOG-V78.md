# PRISM V78 — Keyframe Curves and Clipboard

## Implemented
- Added per-segment easing overrides for each animated property. The outgoing keyframe controls interpolation toward the next keyframe; legacy clip-level easing remains the fallback.
- Added a compact easing-curve preview for Linear, Ease In, Ease Out, and Ease In-Out.
- Added copy/paste of animated keyframes between clips, preserving relative timing, values, and segment easing.
- Paste merges into existing keyframes at matching timestamps and clamps pasted times to the destination clip duration.
- Added a service-worker cache namespace bump to `prism-static-v90`.
- Kept root and deployed HTML synchronized.

## Validation
- V72 recovery, V73 waveform, V74 timeline, V75 clipboard, V76 history, and V77 keyframe regression suites.
- V78 curve interpolation, active segment selection, curve path, copy/paste, relative timing, and easing preservation checks.
- Inline JavaScript syntax checks, service-worker syntax check, release asset validation, and ZIP integrity.

## Scope note
- Curve editing currently provides four easing presets with a visual preview, not a freehand Bezier graph editor.
- Browser runtime and Android device validation are not claimed.
