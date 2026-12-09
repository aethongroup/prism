# PRISM V83 — Export Audio Processing

## Added
- Per-clip 3-band EQ controls: low shelf (120 Hz), peaking mid band (1 kHz), and high shelf (8 kHz), each adjustable from -12 dB to +12 dB.
- Optional dynamics compressor with fixed conservative settings.
- Optional peak limiter stage after compression.
- Audio processing settings are stored on the clip as `audioFx` and therefore persist with project serialization.
- Processing chain is applied in the offline audio mix used by WAV and MP4 export.
- Service worker cache namespace advanced to `prism-static-v95`.

## Compatibility and limitations
- Existing clips without `audioFx` retain neutral EQ and disabled dynamics processing.
- The controls apply to WAV and MP4 offline audio exports. Live preview and WebM MediaRecorder audio remain unchanged in this release.
- This release has source-level and syntax checks; browser audio-rendering and device playback tests remain required.
