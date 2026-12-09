# PRISM V89 — Audio Effects Rack

- Added per-clip Audio Effects Rack controls for Reverb wet level, Delay wet level, Stereo Width, and a noise-gate-style dynamics stage.
- Reverb uses a generated stereo convolution impulse and a parallel wet send.
- Delay uses a feedback delay line with bounded feedback and a parallel wet send.
- Stereo width uses a stereo matrix: 0 = mono, 1 = original width, 2 = widened.
- Effects are stored in each clip's `audioFx` object and are rendered by the existing OfflineAudioContext mix used for WAV and MP4 exports.
- Kept the dry signal connected; wet effects are parallel sends.
- Updated service-worker cache namespace to `prism-static-v101`.
- Updated regression checks to accept later service-worker cache versions rather than pinning all historical tests to V100.

## Scope and limitations

- These new rack effects currently apply to WAV and MP4 audio rendering through `mixAudio`; live preview and WebM recording do not yet share this rack.
- The noise-gate control is implemented as a high-ratio dynamics-compressor stage, so it behaves as a gate/expander approximation rather than a dedicated envelope-following gate.
- Audio quality, stereo imaging, and performance still require real browser/device listening tests.
