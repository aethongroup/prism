# PRISM V75 — Timeline Clipboard & Editing Shortcuts

## Implemented
- Added an internal timeline clipboard for one or multiple selected clips.
- Ctrl/Cmd+C copies selected clips; Ctrl/Cmd+X cuts unlocked selected clips; Ctrl/Cmd+V pastes at the playhead.
- Relative timing between copied clips is preserved, with the earliest copied clip aligned to the paste position.
- Pasted clips receive fresh IDs while retaining their media references and clip properties.
- Paste prefers the original track position, then an unlocked track of the same kind, and creates a matching track when needed.
- Clips whose referenced media is unavailable are skipped rather than inserted as broken timeline items.
- Ctrl/Cmd+D duplicates the current selection immediately after its latest end while preserving group offsets.
- Root and deployed HTML are synchronized; service-worker cache namespace is `prism-static-v87`.

## Validation
- Root/deployed HTML parity.
- Clipboard helper tests for single/multiple clip copy, relative timing, new IDs, track fallback and missing media handling.
- Inline JavaScript syntax checks.
- Existing V72 recovery, V73 waveform, V74 timeline and release asset checks.
- Service-worker syntax check and ZIP integrity.

## Scope note
- Clipboard is internal to the current PRISM page session; it is not an operating-system clipboard format.
- Browser runtime and Android device validation are not claimed.
