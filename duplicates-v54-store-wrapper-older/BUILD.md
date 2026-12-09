# PRISM store app (Android and iOS)

A Capacitor wrapper around the PRISM web app (v54). The app code is in `www/`. This project was generated and synced here, but it was **not compiled**: there is no Android SDK or Xcode in my environment. Expect to do the first build yourself.

## One-time setup
- Node.js 20 or newer. Then, in this folder: `npm install`
- Android: Android Studio (it brings the SDK and a suitable JDK). Targets API 36, minimum Android 7.0 (API 24).
- iOS: a Mac with Xcode. Minimum iOS 15. The iOS project uses Swift Package Manager, so no CocoaPods.
- **Choose the app id now.** It is `com.aethon.prism` in `capacitor.config.json` (and `appId` must match in both projects). The store never lets you change it after publishing. To change it before you start, edit `capacitor.config.json`, delete the `android` and `ios` folders, and run `npx cap add android` and `npx cap add ios` again (then redo the icon and permission steps, or copy them from this zip).

## Build
- Android: `npx cap sync android`, then `npx cap open android`. In Android Studio: Build > Generate Signed App Bundle > Android App Bundle. Keep the signing key safe. Upload the `.aab` in Google Play Console.
- iOS: `npx cap sync ios`, then `npx cap open ios`. In Xcode: App target > Signing & Capabilities: pick your team. Product > Archive > Distribute App > App Store Connect.

## Updating the web app
Copy the new `index.html`, `sw.js`, `manifest.webmanifest`, `i18n/` and icons into `www/`, raise the version in the store (Android `versionCode`/`versionName` in `android/app/build.gradle`; iOS version and build number in Xcode), then run `npx cap sync`.

## What is already set up
- App name PRISM, icons from the AETHON logo (Android square, round and adaptive icons on a #05060A background; iOS 1024 px icon without transparency).
- Permissions: camera and microphone (Android manifest; iOS usage texts). Both are optional features, so the Android camera/microphone are marked not required.
- Saving and sharing: inside the app, an exported video goes to the phone's share sheet (Save to Files, Photos, WhatsApp...) through the Capacitor Filesystem and Share plugins. A plain browser download does not work inside a WebView, so this bridge is needed.
- The screen-recording button hides itself (WebViews cannot capture the screen). Camera recording uses the system permission prompt.

## Not verified
- Compiling, signing, running on a device or emulator, the real share sheet, camera permission prompts in the WebView, and whether the PRISM service worker behaves inside the app (the app also works without it: files are bundled).
- Keep an eye on: very large exports in the WebView (memory), and the first launch permission flow.
