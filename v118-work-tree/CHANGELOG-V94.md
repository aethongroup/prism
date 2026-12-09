# PRISM V94 — Offline Audio FX Automation

- Extended clip-local Reverb, Delay, Stereo Width and Wet/Dry automation to the OfflineAudioContext mixer used by WAV and MP4 export.
- Offline curves are sampled from the same linear `audioFxAt` evaluator used by live preview, at up to 30 samples per second with a bounded 1,200-point curve.
- Added automated stereo-width matrix gains, dry-path attenuation, reverb send level and delay wet/feedback levels.
- Replaced randomized offline reverb impulse generation with a deterministic decaying impulse for repeatable renders.
- Updated static asset cache namespace to `prism-static-v106`.

Notes:
- Automation is clip-local in offline rendering; overlapping clips are rendered as independent buffer-source chains.
- EQ and dynamics remain static; their automation is not included in this release.
- No real browser audio-quality or device listening test is claimed.
