# PRISM V100 — QA-03 Timeline & Keyframe Hardening

## Fixed
- Added keyframe-lane normalization before single-clip and multi-track splitting.
- Legacy clips with missing, malformed, or non-array keyframe lanes no longer risk throwing during split operations.
- Invalid keyframe entries are discarded; valid points are converted to finite numeric values and sorted before the split.
- Existing split behavior is preserved: video/audio source in-points advance by the split offset multiplied by clip speed, and right-side keyframes are shifted to clip-local time.

## Validation
- Added `tools/test-qa03-timeline.mjs` covering malformed legacy lanes, split duration/source continuity, keyframe partitioning, split-all behavior, and locked/out-of-range clip safeguards.
- Updated the Service Worker cache namespace to `prism-static-v115`.
- Source and deployed HTML remain byte-identical.

## Not claimed
- No real browser pointer/timeline interaction, large-project performance, frame-accurate playback, or device acceptance testing was performed.
