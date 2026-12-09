# PRISM V81 — Color Scopes

## Added
- RGB histogram scope with separate red, green, and blue traces.
- Luma waveform scope.
- Approximate chroma vectorscope.
- Scopes dock can be shown/hidden from the transport bar.
- Scopes analyze a 160×90 downsample of the current rendered frame and throttle refreshes to reduce preview overhead.
- Scope failures are isolated and cannot interrupt the main preview.
- Service worker cache namespace advanced to prism-static-v93.

## Notes
- Scopes are visual monitoring aids, not broadcast-calibrated measurement instruments.
- The vectorscope is an approximate RGB-derived chroma plot.
- Browser/device runtime testing is still required.
