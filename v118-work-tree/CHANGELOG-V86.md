# PRISM V86 — Audio Metering & Monitoring

- Added a live master-output peak meter with dBFS readout and clipping indicator.
- Routed live media-element audio through a shared AnalyserNode before playback and WebM capture outputs.
- Meter samples the master signal during playback and refreshes with the playback animation frame.
- Audio graph remains lazily initialized from the user's Play gesture; browsers without Web Audio retain native playback fallback.
- Bumped service-worker cache namespace to prism-static-v98.

## Scope note
- The meter is a master-bus peak/RMS measurement, not separate per-track metering.
- Runtime audio routing and capture still require browser/device testing.
