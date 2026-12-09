# PRISM V100 — QA-04 Playback & Synchronization

## Playback hardening
- Added deterministic active-media resolution keyed by media ID. When the same asset is referenced by overlapping timeline clips, the topmost/latest track-and-clip entry is selected for the shared HTMLMediaElement, preventing competing seeks and repeated pause/play operations.
- `syncVideos()` now schedules at most one seek per active media ID.
- Replaced accumulated frame-delta timeline advancement with a monotonic playback anchor, preventing long-frame/background-tab delays from permanently slowing the timeline clock.
- Added playback epochs so stale animation-frame callbacks and delayed seek completions cannot restart playback after pause or a new playback session.
- Added per-element seek de-duplication during live playback and verifies that a clip is still the active owner before starting playback after a seek.
- Updated the service-worker cache namespace to `prism-static-v116`.

## Known limitation
A single HTMLMediaElement still cannot play the same media asset at two different source positions simultaneously. For overlapping clips that reference the same media ID, the topmost/latest active clip wins in live playback. Fully independent simultaneous instances require a later per-clip media-element/source architecture.

## Validation
- QA-04 targeted playback tests passed.
- Full V72–V100 automated regression suite passed.
- Seven inline JavaScript blocks parsed successfully.
- Service worker syntax check passed.
- Release validator passed.
- Root and deployed HTML files are identical.
- ZIP integrity check passed.

Browser/device playback and audible synchronization were not physically tested in this environment.
