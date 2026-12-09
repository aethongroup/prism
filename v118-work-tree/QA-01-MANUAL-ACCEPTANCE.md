# PRISM QA-01 — Project & Editing Lifecycle

## Automated coverage
Run `node tools/test-qa01-project-lifecycle.mjs`.
This checks that media import, project save/restore, IndexedDB recovery, media-blob persistence, undo/redo, and WAV/MP4/WebM export entry points remain wired; it also VM-tests project migration and preservation behavior and parses inline scripts.

## Manual browser acceptance (not yet executed)
Use a fresh browser profile and a second run with an existing project. Record browser/OS, device, project size, media codecs, and console errors.

- [ ] Import one video, one image, and one audio file; confirm metadata and thumbnails/waveform.
- [ ] Place media on separate timeline tracks; trim, move, split, and change clip properties.
- [ ] Save, reload the page, reopen the project, and confirm timeline and media references.
- [ ] Close/reopen the browser and verify IndexedDB recovery behavior.
- [ ] Perform multiple edits, Undo each, then Redo each; verify selection and timeline state.
- [ ] Export a short WAV and verify duration, channel count, and audible playback.
- [ ] Export a short MP4 and WebM; verify playback, audio/video sync, and expected dimensions.
- [ ] Repeat with overlapping audio clips, Solo/Mute, volume/pan automation, and effects.
- [ ] Test a large project and monitor memory, UI responsiveness, and recovery after a failed export.
- [ ] Inspect browser console and downloaded files; record pass/fail and attach logs.

## Release gate
Do not label the application production-ready until the manual checklist has been run on at least one desktop browser and one mobile browser/device, with export playback verified. Automated source checks are not proof of real media playback or device compatibility.
