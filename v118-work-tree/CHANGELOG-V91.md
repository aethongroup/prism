# PRISM V91 — Project Audio Presets

## Added
- Added a project-scoped Audio Presets library to the selected audio/video clip panel.
- Added built-in Clean Voice, Podcast, Cinema, Studio, and Bass Boost presets.
- Added Save Current, Apply, and Delete actions for user presets; built-in presets are protected from deletion.
- Presets capture EQ low/mid/high, compressor, limiter, reverb, delay, noise-gate approximation, and stereo width.
- Presets are serialized in the project payload and restored when the project is reopened or recovered from its IndexedDB backup.
- Updated service-worker cache namespace to `prism-static-v103`.

## Notes / limitations
- Presets are project-scoped, not a global library shared across projects/devices.
- Applying a preset replaces the selected clip's listed audio-effect settings; it does not change clip volume, fades, voice processing, or master/track mixer settings.
- Preset save uses the browser prompt; a future UI pass can replace it with an in-panel naming dialog.
- Real-device listening and browser compatibility still require manual testing.
