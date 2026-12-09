# PRISM V71 — Offline Shell & Cache Integrity

## Changes
- Bumped the service-worker cache namespace to `prism-static-v83` to force clients onto the revised worker.
- Added the web app manifest and all declared PWA icon sizes to the required offline precache.
- Preserved the existing optional-font behavior: missing optional fonts do not block installation.
- Navigation now falls back to the cached app shell for network failures and server error responses, without caching an error page over the shell.
- Runtime asset caching now rejects responses marked `Cache-Control: no-store`, wildcard `Vary: *`, and requests carrying an Authorization header.
- Kept runtime caching same-origin and limited to static asset extensions; API and non-GET requests remain excluded.
- Preserved cache cleanup scoped to PRISM-owned cache namespaces only.

## Validation
- Release validation checks every required precache path and every manifest icon path.
- JavaScript syntax checks passed for production browser scripts and the service worker.
- Android package build was not run: this source archive does not include Gradle wrapper/build files.
- Browser/device runtime tests remain required before production deployment.
