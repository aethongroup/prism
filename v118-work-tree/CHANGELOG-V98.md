# PRISM V98 — Live Track Pan

- Added a post-effects `StereoPannerNode` to each live media-element audio graph.
- Connected the panner output to the master analyser, which feeds speakers, stereo master meters and the WebM capture destination.
- Applied the active timeline track's `pan` value during playback and drift-correction updates.
- Added smoothed pan updates using `AudioParam.setTargetAtTime`.
- Updated the timeline pan control to state that it applies to live preview, WebM, WAV and MP4 routes.
- Updated the service-worker cache namespace to `prism-static-v110`.

Limitations:
- Live audio remains media-element based, not a truly independent source per clip. If the same media asset is active in multiple tracks simultaneously, its shared live panner follows the most recently processed active clip/track. Independent overlapping clip routing remains for V99.
- No real-device listening, browser compatibility, or export playback test is claimed.
