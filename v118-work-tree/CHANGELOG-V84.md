# PRISM V84 — Audio Mixer Foundations

- Added a project-wide Master Volume control (0–200%).
- Added independent volume controls for non-text timeline tracks (0–200%).
- Applied track and master gain to the offline audio render path used by WAV and MP4 exports.
- Persisted master and track volume in project save/recovery data; older projects default to 100%.
- Preserved per-clip EQ, compressor, limiter, fade and ducking behavior from V83.
- Bumped service-worker cache namespace to prism-static-v96.

## Scope note
Master/track gain is applied in the OfflineAudioContext render used by WAV and MP4. Live preview and MediaRecorder WebM routing still use the existing media-element graph and do not yet share these mixer gains or V83 per-clip processing. Ducking remains the existing clip-triggered attenuation behavior, not a threshold-driven sidechain compressor.
