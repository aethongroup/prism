/* PRISM service worker — V100 stable project format */
const CACHE = "prism-static-v112";
const CORE_ASSETS = [
  "index.html",
  "manifest.webmanifest",
  "icon-512.png",
  "aethon-splash.js",
  "aethon-auth.js",
  "icon-180.png",
  "icon-192.png",
  "icon-384.png",
  "icon-512.png",
  "icon-512-maskable.png",
];
const OPTIONAL_ASSETS = [
  "fonts/NotoSansKannada.ttf",
  "fonts/NotoSansMyanmar.ttf",
  "fonts/NotoSansKhmer.ttf",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Core assets are required for a usable offline shell. Optional fonts must
    // never prevent installation if a deployment omits one of them.
    await cache.addAll(CORE_ASSETS);
    await Promise.all(OPTIONAL_ASSETS.map(async (asset) => {
      try { await cache.add(asset); } catch (_) { /* optional enhancement */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("prism-static-") && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const navigation = (async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type !== "opaque") {
          const copy = response.clone();
          caches.open(CACHE)
            .then((cache) => cache.put("index.html", copy))
            .catch(() => {});
          return response;
        }
        // A server-side 404/5xx should not replace a usable offline shell.
        return (await caches.match("index.html")) || response;
      } catch (_) {
        return (await caches.match("index.html")) || Response.error();
      }
    })();
    event.respondWith(navigation);
    return;
  }

  // Restrict runtime caching to versionable, same-origin static resources.
  if (!/\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|ttf|otf|webmanifest)$/i.test(url.pathname)) return;
  // Never cache explicitly private or non-cacheable responses.
  if (request.headers.get("authorization")) return;

  const assetResponse = (async () => {
    const cached = await caches.match(request);
    const refresh = fetch(request).then((response) => {
      const cacheControl = response.headers.get("cache-control") || "";
      const vary = response.headers.get("vary") || "";
      const cacheable = response && response.ok && response.type === "basic" &&
        !/\bno-store\b/i.test(cacheControl) && vary.trim() !== "*";
      if (cacheable) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    });

    if (cached) {
      // Return the cached asset immediately; refresh without risking the response.
      refresh.catch(() => {});
      return cached;
    }
    try {
      return await refresh;
    } catch (_) {
      return Response.error();
    }
  })();
  event.respondWith(assetResponse);
});
