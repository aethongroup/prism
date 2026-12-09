# PRISM V74 — Timeline Group Editing & Magnetic Snap

## Implemented
- Added additive multi-selection using Shift, Ctrl, Meta, or the existing multi-select mode.
- Dragging any selected clip now moves the unlocked selected clips together while preserving their relative timing and track placement.
- Group movement is clamped so no selected clip can move before timeline time zero.
- Magnetic snapping now considers the playhead, timeline markers, and the start/end edges of clips outside the moving selection.
- Added a visual snap guide while a clip or group is magnetically aligned.
- Added pointer-cancel cleanup for timeline drag gestures.
- Kept trim gestures scoped to the clip being trimmed; group dragging is move-only.
- Synchronized root and deployed HTML and bumped the service-worker cache namespace to `prism-static-v86`.

## Validation
- Root/deployed HTML parity.
- Timeline snap helper unit checks for start-edge, end-edge, multi-clip and threshold behavior.
- Inline JavaScript syntax checks.
- Existing V72 recovery, V73 waveform and release asset checks.
- Service-worker syntax check and ZIP integrity.

## Scope note
This release improves timeline editing interactions. It does not claim browser-device runtime validation or a native desktop/mobile performance benchmark.
