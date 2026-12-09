# PRISM V100 — Stable Project Format & Release Baseline

## Added
- Added an explicit project envelope: `format: "prism-project"`, `schemaVersion: 1`, and `appVersion: 100` to newly saved projects.
- Added a non-destructive migration path for older project records. It fills missing track/clip audio and editing defaults while preserving unknown project, track, and clip properties.
- Normalized track volume/pan and track state flags during migration.
- Ensured missing markers, audio preset arrays, and master volume receive safe defaults.
- Added protection for projects declaring a schema newer than this build; they are not rewritten by this version.
- Migrated projects are saved through the existing localStorage + IndexedDB recovery path.
- Advanced the service-worker cache namespace to `prism-static-v112`.

## Release scope
- V100 is the first consolidated release baseline for the V72–V100 development series.
- Existing editing, timeline, keyframe, color, LUT, audio effects, automation, track routing, and export systems remain in the project.
- This release does not claim that every browser/device export path has been physically exercised. Real-device playback, long-form export stress, and browser compatibility remain manual acceptance tests.

## Validation
- Added `tools/test-v100-project-schema.mjs` covering legacy migration, missing defaults, preservation of unknown properties, normalization, and future-schema protection.
- Run the full V72–V100 regression suite, release validator, service-worker syntax check, inline-script syntax checks, HTML parity check, and ZIP integrity check.
