# PRISM V77 — Timeline Keyframe Editing

## Implemented
- Replaced the previous single, decorative keyframe indicator with one marker per stored keyframe.
- Positioned keyframe markers according to each keyframe's clip-local time and the current timeline zoom.
- Added separate visual lanes and color coding for X, Y, scale, rotation, opacity, and volume keyframes.
- Clicking a keyframe selects its clip and moves the playhead to the exact keyframe time.
- Dragging a marker retimes that keyframe within its clip, sorts the property keyframe list, updates the playhead, and records the edit in project history.
- Prevented two keyframes for the same property from occupying the same time; invalid collision attempts are rejected.
- Added keyboard activation and accessible labels for keyframe markers.
- Synchronized root and deployed HTML; bumped the service-worker cache namespace to `prism-static-v89`.

## Validation
- V77 unit/interaction checks for time-to-pixel mapping, clamping, collision rejection, marker rendering, pointer dragging, playhead synchronization, history recording, and keyboard accessibility.
- Existing V72 recovery, V73 waveform, V74 timeline, V75 clipboard, and V76 history regression checks.
- Inline JavaScript syntax checks, service-worker syntax check, release asset validation, and ZIP integrity.

## Scope note
- This release makes existing keyframes visible and editable directly on the timeline. It does not add new animated properties or a separate full-height graph editor.
- Browser runtime and Android device validation are not claimed.
