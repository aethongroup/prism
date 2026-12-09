# PRISM V93 — Audio Effects Automation

- Added per-clip audio FX automation lanes for Reverb Wet, Delay Wet, Stereo Width and Wet/Dry mix.
- Added playhead-based keyframe insertion and removal controls in the selected clip's audio processing panel.
- Automation points are stored on the clip's `audioFx.automation` object and therefore travel with normal project serialization and clip duplication.
- Added linear interpolation between automation points, with endpoint hold before the first and after the last point.
- Live audio FX updates now receive clip-local playback time and evaluate automation continuously during playback.
- Added a live dry-path gain control driven by Wet/Dry automation.
- Updated the static asset cache namespace to `prism-static-v105`.

Notes:
- Automation currently targets live preview and the WebM capture route that records the live audio graph. It is not yet integrated into offline WAV/MP4 rendering.
- Automation properties in this release are Reverb Wet, Delay Wet, Stereo Width and Wet/Dry. EQ and dynamics automation are not included yet.
- When multiple overlapping clips reference the same media element, they still share one live FX graph; per-clip automation can therefore contend for that shared graph. This is a known limitation for a future routing refactor.
- Automated values interpolate linearly. No browser/device listening test is claimed.
