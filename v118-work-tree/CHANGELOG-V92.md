# PRISM V92 — Audio Effects Workflow

- Added per-clip bypass toggles for EQ, compressor, limiter, reverb, delay, noise gate and stereo width.
- Added global A/B bypass for quick processed-vs-bypassed comparison in the live audio graph.
- Added Copy FX to Selected for multi-selected audio/video clips; copies settings without sharing mutable objects.
- Effect enable states are stored on each clip's `audioFx` object and travel with normal project serialization and timeline clipboard duplication.
- Updated the static asset cache namespace to `prism-static-v104`.

Notes: A/B bypass is a live-preview control and is not serialized. Offline render/export processing continues to use the existing export chain; the new enable-state map is currently applied by the live graph only. No browser/device listening test is claimed.
