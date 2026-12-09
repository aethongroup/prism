# PRISM V100 — QA-05 Export Reliability

## Export hardening
- Added WAV PCM/RIFF validation and a clear guard against exceeding the 32-bit RIFF data-size limit (4 GiB container boundary).
- Added cancellation checkpoints during offline audio graph construction and after OfflineAudioContext rendering.
- MP4 export now refuses to silently produce a video-only file when the project has enabled audio clips but audio preparation fails.
- MP4 export now refuses to silently omit a prepared soundtrack when the browser has no supported AudioEncoder configuration.
- WebM recording now uses a `try/finally` cleanup path: stop the recorder on cancellation/error, await its stop event, pause playback, and release locally owned capture tracks.
- Added validation for empty recorder output and empty export blobs.
- Added lifecycle cleanup for export object URLs when the result is closed, with a delayed cleanup after download activation.
- Updated Service Worker cache namespace to `prism-static-v117`.

## Validation
- All 35 `tools/test-*.mjs` tests passed, including the new QA-05 suite.
- Seven inline JavaScript blocks parsed successfully.
- WAV writer was exercised for RIFF/WAVE headers and the 4 GiB overflow guard.
- Release validator passed; root/deployed HTML files match; Service Worker syntax check passed; ZIP integrity passed.

## Known limitations
- OfflineAudioContext rendering cannot be interrupted once the browser has entered `startRendering()`; cancellation is checked before and immediately after that operation.
- Browser/device export output, MP4 codec interoperability, and audible A/V sync still require real-device testing. These automated checks do not certify those behaviors.
