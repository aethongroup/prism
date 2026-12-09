# PRISM V87 — Per-track Audio Metering

- Added independent peak/RMS metering taps for audio/video media referenced by each timeline track.
- Added compact per-track meters with dBFS peak readouts and clipping indicators.
- Kept per-track analyser taps parallel to the master bus, so monitoring does not replace or reroute the master output.
- Dynamically removes meter widgets for tracks no longer containing audio-capable media.
- Bumped service-worker cache namespace to prism-static-v99.

## Scope note
- Track meters reflect media-element signal grouped by timeline track membership; if the same media element is reused on multiple tracks, its signal can appear on each corresponding meter.
- Browser/device runtime and audible mix validation are still required.
