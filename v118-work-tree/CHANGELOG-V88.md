# PRISM V88 — Stereo Metering and Peak Hold

- Added independent left/right channel analysers for the master output and each timeline audio-capable track.
- Added stereo L/R bar rendering, peak-hold markers with a 900 ms hold and gradual decay, and latched clipping warnings.
- Kept analyser branches parallel to existing audible and recording routes; monitoring taps do not replace the master bus.
- Added per-track stereo peak readouts and retained RMS reporting in track tooltips.
- Added centered stereo-panner taps so mono sources can be monitored on both sides.
- Disconnects obsolete track meter branches and analyser nodes when clips or tracks are removed.
- Bumped service-worker cache namespace to prism-static-v100.

## Scope note
- Stereo meters rely on browser Web Audio channel routing and actual media playback; mono sources may report equivalent L/R values.
- Browser/device runtime, audible mix, and stereo-channel validation remain required.
