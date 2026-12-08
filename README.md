# PRISM

Source for PRISM, the video and design editor by DATUM.

- `prism/desk-src/app` - the web app served at https://prism-axd.pages.dev. index.html carries the inline dictionary; i18n/<code>.json and i18n/<code>.js are the same pack in two shapes and are regenerated together.
- `prism/desk-src` - the Electron desktop shell.
- `prism-android-src` - the Android wrapper: a plain Gradle project that copies a payload's app/ into assets/ and loads it from https://appassets.androidplatform.net, not file://, which a WebView refuses for media capture.
- `tools/release` - build and gate scripts: stamping, page integrity, cache version, payload assembly, i18n gates.
- `.github/workflows/prism-*.yml` - build and gate workflows.

This repository is a filtered history of the PRISM paths from the shared aethon-desktop repository, so git log here is PRISM's own history. Vendored node_modules is not in this history.

---

**DATUM site:** https://datumhq.pages.dev/ — products, release downloads and install links: https://datumhq.pages.dev/install/
