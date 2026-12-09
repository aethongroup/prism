# PRISM V100 — QA-06 Export Artifact Validation

## Export artifact checks
- Added a final container-signature validation step before presenting any export download.
- WAV output must contain RIFF/WAVE identifiers.
- MP4 output must begin with a structurally plausible `ftyp` box whose declared size fits the produced Blob.
- WebM output must begin with the EBML signature.
- GIF output must contain a GIF87a or GIF89a signature.
- Empty, truncated, or mismatched output is rejected with a format-specific error instead of being offered as a download.
- Export completion now awaits validation before creating the download UI.
- Updated Service Worker cache namespace to `prism-static-v118`.
- Added `QA-06-EXPORT-ACCEPTANCE.md` with the real-browser/device checks still required.

## Validation
- Added automated positive and negative fixtures for WAV, MP4, WebM and GIF signatures.
- All 36 `tools/test-*.mjs` suites passed.
- Seven inline JavaScript blocks parsed; root/deployed HTML match; release validator and Service Worker syntax check passed; ZIP integrity passed.

## Known limitations
- These are container-header checks, not full media decoders. They do not prove that every MP4/WebM packet, codec profile, duration, audio track, or A/V synchronization is valid.
- Actual exports still require playback validation in supported desktop and mobile browsers, including long-duration and high-resolution stress cases.
