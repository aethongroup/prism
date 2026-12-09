# PRISM V97 — Per-Track Offline Routing

- Added a dedicated offline audio bus for each timeline track during WAV/MP4 audio mixing.
- Routed every clip on a track through that track's shared gain bus, then through a stereo panner into the master bus.
- Moved track-volume application from individual clip gain nodes to the track bus, keeping clip automation independent from track gain.
- Added per-track Pan control (`-1` left, `0` center, `+1` right) and persisted it in project restore data.
- Kept Solo/Mute/Hidden filtering at the track routing boundary.
- Advanced service-worker cache namespace to `prism-static-v109`.

Limitations:
- Track pan currently applies to offline WAV/MP4 mixing only; the existing HTMLMediaElement live preview path still shares media sources and is not yet independently routed per clip/track.
- This release does not claim independent live routing for overlapping clips that reuse the same media asset.
- No real-device listening or browser compatibility test is claimed.
