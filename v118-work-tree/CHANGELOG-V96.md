# PRISM V96 — Track Solo & Routing Controls

- Added a per-track Solo (`S`) control in the timeline track header.
- Added a shared `trackAudioEnabled` policy used by live preview/WebM gain calculation and OfflineAudioContext WAV/MP4 mixing.
- Solo mode is exclusive across tracks: when one or more tracks are soloed, non-solo tracks are excluded from the mix; clearing all Solo buttons restores normal playback.
- Preserved track `muted`, `hidden`, `locked`, and `solo` flags when restoring project data, alongside the existing track volume.
- Updated the static asset cache namespace to `prism-static-v108`.

Notes:
- The current HTMLMediaElement-based live engine reuses one media element when the same media asset is referenced by multiple clips. Solo behavior is reliable for ordinary distinct media assets, but shared-media overlapping clips cannot yet have fully independent simultaneous live routing. Offline WAV/MP4 mixing creates independent clip sources.
- No real-device listening or browser compatibility test is claimed.
