# PRISM V95 — EQ & Dynamics Automation

- Added clip-local keyframe automation lanes for EQ Low, EQ Mid and EQ High gain.
- Added keyframe automation for compressor threshold and limiter ceiling.
- Applied the new curves to live preview / WebM processing and OfflineAudioContext WAV / MP4 rendering.
- Added editable compressor-threshold and limiter-ceiling controls with bounded ranges.
- Expanded the shared `audioFxAt` interpolation evaluator to cover all V95 properties.
- Updated static asset cache namespace to `prism-static-v107`.

Notes:
- Compressor and limiter automation changes threshold only; ratio, attack, release and knee remain fixed.
- Dynamics automation has effect only when the corresponding Compressor or Limiter is enabled.
- Browser/device listening and export-quality tests are not claimed.
