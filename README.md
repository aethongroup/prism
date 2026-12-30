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

**The Android builder was removed from this repository on 2026-12-30, and it is not coming back here.**
`prism-build-android.yml` could not build - this repository has no keystore secrets (measured that day:
`GET /repos/aethongroup/prism/actions/secrets` answered `total_count 0`) - and nothing dispatched it: it was
`workflow_dispatch` only and the tree has not moved since 2026-12-27. Its last run (52174158697) sat on the
run page as a three-day-old red that read like a live gate, which is worse than no gate. The builder that
actually ships PRISM for Android is `prism-android-build.yml` in **aethongroup/aethon-desktop**, which is where
1.0.159 was built (run 52411413277, head 5cd86dd), and it carries the debuggable gate itself. The removed file
is in this repository's history if the keystore route is ever wanted again.

This repository is a filtered history of the PRISM paths from the shared aethon-desktop repository, so git log here is PRISM's own history. Vendored node_modules is not in this history.

---

**DATUM site:** https://datumhq.pages.dev/ — products, release downloads and install links: https://datumhq.pages.dev/install/
