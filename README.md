# PRISM

> **This repository is not the tree that deploys.** The web app served at
> https://prism-axd.pages.dev is built and deployed from `prism/desk-src/app` in
> **aethongroup/aethon-desktop**, and that tree runs ahead of this one: on 2026-12-09 this repo's
> `sw.js` was at `prism-static-v267` while live was `v271`. A fix committed here ships nothing, and a
> deploy from here is a rollback - `tools/release/prism-mirror-deploy.sh` now refuses to run in this repo for
> that reason.
>
> This is a filtered split of the PRISM paths from aethon-desktop, kept for PRISM's own history. Read
> it, do not ship from it. Fix PRISM in aethon-desktop.

Source for PRISM, the video and design editor by DATUM.

- `prism/desk-src/app` - a split copy of the web app. The copy that is served at https://prism-axd.pages.dev lives in aethon-desktop and is ahead of this one. index.html carries the inline dictionary; i18n/<code>.json and i18n/<code>.js are the same pack in two shapes and are regenerated together.
- `prism/desk-src` - the Electron desktop shell.
- `prism-android-src` - the Android wrapper: a plain Gradle project that copies a payload's app/ into assets/ and loads it from https://appassets.androidplatform.net, not file://, which a WebView refuses for media capture.
- `tools/release` - build and gate scripts: stamping, page integrity, cache version, payload assembly, i18n gates.
- `.github/workflows/prism-*.yml` - build and gate workflows.

This repository is a filtered history of the PRISM paths from the shared aethon-desktop repository, so git log here is PRISM's own history. Vendored node_modules is not in this history.

---

**DATUM site:** https://datumhq.pages.dev/ — products, release downloads and install links: https://datumhq.pages.dev/install/
