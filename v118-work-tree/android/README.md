# PRISM Android host (v70)

Drop these files into the Android Studio project the APK is built from.

```
app/src/main/AndroidManifest.xml
app/src/main/java/com/aethon/prism/MainActivity.java
app/src/main/assets/index.html      <- the web build (public/index.html)
app/src/main/assets/i18n/*.js       <- language packs (fetch() cannot read file://)
```

`MainActivity` exposes `window.AndroidPerm` to the page:

| call | effect |
| --- | --- |
| `AndroidPerm.get(kind)` | `"granted" \| "denied" \| "prompt"` for `cam`, `mic`, `store`, `notif`, `scr` |
| `AndroidPerm.request(kind)` | opens the real Android runtime prompt; result returns to `window.onNativePermResult(kind, ok)` |
| `AndroidPerm.settings(kind)` | opens the app's system settings screen (or notification settings) |

`onPermissionRequest` (camera / mic inside the WebView) and `onShowFileChooser`
(file picker for import) are handled natively, so the web layer never has to
fake a permission.

If the app uses a different package name, change `package="com.aethon.prism"`
and the Java `package` line together.
