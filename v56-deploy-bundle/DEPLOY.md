# Putting PRISM on Cloudflare Pages

1. Cloudflare dashboard > Workers & Pages > Create > Pages > Upload assets (direct upload). Drag the **contents** of this folder (index.html, sw.js, manifest, icons, `i18n`, `_headers`), not the folder itself. `_headers` must sit at the top level.
2. Add your domain under Custom domains. The app needs HTTPS: the service worker, camera, microphone and file sharing only work on a secure address.
3. Open the live address once, wait a few seconds, then reload. Turn the network off and reload again: PRISM should still open (offline mode). Languages you opened while online also work offline.
4. Statistics (optional): in the same project open Metrics and enable Web Analytics. Cloudflare then adds its own script, so leave `AN.cloudflare` empty in index.html.
5. Updating: upload the new folder. The old version is replaced the next time someone opens the app online; a small "PRISM was updated" message appears.

## What `_headers` does
- Content-Security-Policy: allows only this site, Google Fonts, and the three analytics services. It was tested with the app: load, language change, template, MP4 and GIF export, camera recording, theme switch, offline service worker. No violations.
- If you add anything new that loads from another site (a font, a script, a video), add that site to the policy or the browser will block it.
- Permissions-Policy: camera, microphone and screen capture only for this site.
- index.html, sw.js and the manifest are never cached stale; language files cache for one hour, icons for one day.
- Stuck on an old version while testing? Browser tools > Application > Service Workers > Unregister, then reload.
