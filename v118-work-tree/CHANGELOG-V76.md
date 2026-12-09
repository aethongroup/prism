# PRISM V76 — Reliable Project Undo / Redo

## Implemented
- Expanded project history snapshots to include timeline markers and loop state in addition to project settings and tracks.
- Added duplicate-snapshot suppression to avoid filling history with identical states.
- Added a bounded history policy: maximum 80 entries and an 18 MiB serialized snapshot budget, retaining the newest state.
- Corrected history branching: a new edit after Undo discards the Redo branch.
- Added Undo / Redo button disabled states and accessible `aria-disabled` metadata.
- Made restore validate snapshots, restore timeline metadata, clear stale selection, refresh the editor, and persist the restored state.
- Root and deployed HTML are synchronized; service-worker cache namespace is `prism-static-v88`.

## Validation
- Root/deployed HTML parity.
- History tests for marker/loop restoration, duplicate suppression, undo/redo, branch truncation, bounded retention, and button states.
- Inline JavaScript syntax checks and service-worker syntax check.
- Existing V72 recovery, V73 waveform, V74 timeline, and V75 clipboard regression checks.
- Release asset validation and ZIP integrity.

## Scope note
- History snapshots cover project settings, tracks, markers, and loop state. Media blobs remain in the existing IndexedDB media store and are not copied into each history entry.
- Browser runtime and Android device validation are not claimed.
