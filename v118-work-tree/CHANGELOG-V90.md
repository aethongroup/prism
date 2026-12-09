# PRISM V90 — Live Audio Effects

## Added
- Added a persistent live Web Audio effects chain for each loaded audio/video media source.
- Live preview and MediaRecorder/WebM capture now pass through the same master audio route after per-source effects.
- Live chain includes 3-band EQ, compressor, limiter, compressor-based noise reduction gate, mid/side-style stereo width matrix, convolution reverb send, and feedback delay send.
- Active clip audio settings update the corresponding live media chain during playback.
- Updated clip-panel labels to identify Live, WebM, WAV, and MP4 processing routes.
- Bumped the service-worker cache namespace to `prism-static-v102`.

## Notes / limitations
- A media element has one Web Audio source and one live FX chain. If the same media asset is used by overlapping clips with different FX settings, the most recently processed active clip in timeline iteration controls that shared chain.
- The noise gate remains a compressor-based approximation, not a dedicated expander/gate with a hard threshold envelope.
- WAV/MP4 offline processing remains on its existing offline graph; this release adds the live graph for preview and WebM capture.
- Browser/device audio quality and recording output still require manual listening tests.
