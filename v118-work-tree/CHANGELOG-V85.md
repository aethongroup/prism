# PRISM V85 — Unified Live Mixer Gain

- Added a shared live gain calculation for preview playback and MediaRecorder/WebM capture.
- Applied per-track volume and project Master Volume to active media elements during playback.
- Kept clip automation, fades, and duck attenuation in the same gain calculation.
- Muted and hidden tracks now contribute zero live audio gain.
- Master and track gain changes take effect on the next playback frame without restarting playback.
- Bumped service-worker cache namespace to prism-static-v97.

## Scope note
- Offline WAV/MP4 processing remains on the V84 OfflineAudioContext mixer.
- This release unifies live preview and WebM element routing for gain controls; it does not yet unify every per-clip EQ/compressor/limiter effect across all export formats.
- Browser and Android runtime audio playback has not been device-tested in this build environment.
