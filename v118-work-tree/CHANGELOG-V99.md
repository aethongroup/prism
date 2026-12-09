# PRISM V99 — Per-Clip Audio Routing Controls

## Added
- Added persistent `pan` state to newly created clips, defaulting to center (`0`).
- Added a `Clip Pan · L / R` inspector slider for audio/video clips.
- Live preview combines the selected clip pan with its parent track pan on the media's current live panner.
- Offline WAV/MP4 mixing inserts a dedicated `StereoPannerNode` per rendered clip before the track bus, keeping clip pan independent from track pan.
- Bumped the service-worker cache namespace to `prism-static-v111`.

## Scope and known limitation
- The offline renderer has an independent pan stage for every clip.
- Live playback still uses one `HTMLMediaElement` and one live effects/pan graph per media-library item. Therefore, two simultaneously active clips referencing the same media item cannot have fully independent live playback positions or independent live effect chains. This release does not claim to solve that shared-source limitation; it establishes clip-level pan control for the active live source and independent clip pan in offline rendering.

## Validation
- Added `tools/test-v99-clip-routing.mjs`.
- Ran all version regression scripts from V72 through V99 successfully.
- Ran release validator, service-worker syntax check, inline-script syntax checks, and ZIP integrity check.
- No real-device/browser audio listening test was performed.
