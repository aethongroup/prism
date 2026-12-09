# PRISM QA-06 — Export Artifact Acceptance Checklist

Automated header validation is a first-line guard only. Complete these checks in real browsers/devices before marking export production-ready.

## WAV
- [ ] Export a short mono project and open the WAV in an external player.
- [ ] Export a stereo project and verify left/right channel playback.
- [ ] Confirm duration, sample rate, channel count and audible output.
- [ ] Export a long project and monitor memory use and completion behavior.

## MP4
- [ ] Export a project with video and audio; verify both tracks are present.
- [ ] Play from beginning, middle and end; check audible A/V synchronization.
- [ ] Verify output in at least two independent players.
- [ ] Test each supported resolution, frame rate and available codec profile.
- [ ] Confirm export failure is surfaced when audio encoding is unsupported.

## WebM
- [ ] Export with audio and verify both video and audio tracks.
- [ ] Export without audio and confirm the UI reports that accurately.
- [ ] Check playback in supported Chromium and Firefox versions.
- [ ] Cancel during playback and verify recorder/capture tracks are released.

## GIF
- [ ] Export a short animation and open it in an external viewer.
- [ ] Verify dimensions, frame timing and loop behavior.

## Device coverage
- [ ] Desktop Chromium.
- [ ] Desktop Firefox.
- [ ] Android Chrome on a representative mid-range device.
- [ ] iOS Safari where supported.

Record browser version, OS/device, source media details, output size, duration and any console errors for every failure.
