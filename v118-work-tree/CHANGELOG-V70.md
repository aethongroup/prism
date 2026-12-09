# PRISM V70 — Service Worker & Deployment Hardening

## Changes
- Bumped the service-worker cache namespace to `prism-static-v82` so existing clients receive the revised worker and cached shell.
- Made optional font caching non-fatal; a missing optional font can no longer abort service-worker installation.
- Restricted runtime caching to same-origin static asset extensions, avoiding accidental persistence of API/dynamic responses.
- Kept navigation network-first with an offline `index.html` fallback.
- Changed static asset handling to cache-first with background revalidation, reducing repeat-load latency while allowing updates to replace cached assets.
- Limited old-cache cleanup to PRISM cache namespaces rather than deleting unrelated origin caches.
- Added deployment response headers for clickjacking protection and browser capability restrictions while preserving camera, microphone, geolocation, and display capture for PRISM.

## Validation
- Confirmed the service-worker precache paths exist in the V69 archive.
- Syntax validation: `node --check public/sw.js`.
- Deployment note: publish the contents of `prism/` with `public/` as the web root (or preserve the existing deployment mapping).

## Scope
This is a focused reliability/security release. It does not claim a full browser, Android APK, or desktop build verification; those require their respective build environments and runtime tests.
