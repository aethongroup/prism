# PRISM V100 — Stabilization Pass 1

## Hardening
- Hardened project migration against null, array, and otherwise malformed track/clip entries.
- Normalized project dimensions, frame rate, master volume, and media/text counters to bounded finite values.
- Normalized track and clip volume/pan values and repaired malformed keyframe, property, and effect containers.
- Preserved unknown root, track, and clip properties to avoid stripping forward-compatible metadata.
- Kept future schema versions protected from downgrade writes.
- Advanced the service-worker cache namespace to `prism-static-v113`.

## Validation
- Added `tools/test-v100-stability.mjs` covering malformed data, bounds, field preservation, future-version protection, HTML parity, inline script parsing, and cache namespace.
- This is static and VM-based validation. It does not replace browser, device, media playback, or export QA.
