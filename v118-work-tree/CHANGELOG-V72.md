# PRISM V72 — Project Recovery & Storage Resilience

## Implemented
- Upgraded the existing IndexedDB database from version 1 to version 2.
- Preserved the existing `media` object store and added `project-backups`.
- Added per-project recovery snapshots alongside the normal localStorage project record.
- Added fallback loading when a localStorage project record is absent, malformed, or invalid.
- Added clear warnings when project persistence fails and a recovery notice when a backup is restored.
- Kept media blobs in the existing `media` store; recovery snapshots retain the media metadata and references.
- Updated both root and deployed app HTML identically and bumped the service-worker cache namespace to `prism-static-v84`.

## Validation
- Release validator: run with Node.js using `node tools/validate-release.mjs`.
- Inline JavaScript syntax checked with Node.js.
- Root/deployed HTML parity and required persistence code checked.

## Important limitation
The IndexedDB project snapshot is a second copy of project metadata and timeline state, not a replacement for exporting a `.prism` archive. Media blobs must already have been successfully stored in IndexedDB. Browser/device runtime and Android build tests are not claimed by this release.
