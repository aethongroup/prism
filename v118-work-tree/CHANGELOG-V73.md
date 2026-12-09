# PRISM V73 — Waveform Performance & Audio Resource Management

## Implemented
- Added a bounded waveform job queue (maximum two simultaneous audio decodes) to avoid decoding many imported media files at once.
- Deduplicated concurrent waveform requests per media item.
- Built waveform peaks from every decoded audio channel, not only channel zero.
- Increased the internal waveform canvas resolution for sharper display on high-density screens while keeping the timeline layout unchanged.
- Closed each temporary AudioContext in a `finally` path, including decode and canvas failures.
- Prevented stale waveform jobs from updating the timeline after their media item is no longer present.
- Synchronized root and deployed HTML and bumped the service-worker cache namespace to `prism-static-v85`.

## Validation
- Root/deployed HTML parity.
- Inline JavaScript syntax checks.
- Service-worker syntax check.
- Release asset validation and ZIP integrity.

## Scope note
This release improves waveform generation and resource handling. It does not claim a new native audio engine, real-time device benchmark, or Android runtime validation.
