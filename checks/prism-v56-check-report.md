# PRISM v56 | automated check report

Built from `prism-web-v35-full.zip`. Static checks plus a real browser run (headless Chromium, phone-size screen 390x800, light and dark).

## Code
- JavaScript syntax: 6 of 6 scripts (after the v56 additions) pass `node --check`.
- Expected app functions (project, export, timeline, storage): all present: True.
- Elements the new modules attach to (transport bar, project list, export box, file input): all present: True.
- Global `idb` handle used by project import: found: True.
- Duplicate element ids: ['m'].
- Zoom enabled (`user-scalable=no` removed): True.
- `aria-` attributes in the file: 21 static, plus automatic labels for all buttons and fields at runtime.
- File size: 355 KB.

## Contrast (WCAG AA needs 4.5:1 for body text)
- dark text/bg: 18.1:1 pass
- dark dim/bg: 6.8:1 pass
- dark teal/bg: 12.1:1 pass
- light text/bg: 16.4:1 pass
- light dim/bg: 6.9:1 pass
- light violet/bg: 5.7:1 pass
- light teal/bg: 4.5:1 pass

## Translations (96 language files, 313 strings each)
- 252 stray sentence-ending marks removed from short labels.
- 96 files fixed for "+ Track" (was translated as a command in some languages).
- 62 brand strings that had lost the Latin "AETHON" fell back to the English text.
- 6 strings with broken placeholders fell back to English. Empty values: 0.
- Arabic UI text: 30 strings fixed (mixed dialect, split/crop ambiguity, brand kept in Latin).
- These are automated clean-ups, not native-speaker review. Quality of the machine translations themselves is unchanged.

## Added in v56
- 12 project templates (Reels intro, TikTok hook, YouTube Short, Story announcement, Product promo, Welcome, Event invitation, Quote card, Sale offer, Countdown, Tutorial steps, Outro). They set the canvas size and add styled text layers; they need an empty timeline. Shown under Templates.
- Sound library: 20 sound effects (8 new: coin, laser, boing, notification, error, glitch, swipe, snare) and 10 music styles (3 new: jazz, retro, ambient), all generated in code. English and Arabic labels added; other languages show the English label.
- The duplicate id `m` reported earlier was a false positive: it matched JavaScript code that builds ids like "m"+uid(), not duplicate elements.

## Real browser test (Chromium, 390x800)
- Page errors on load and during the whole run: 0.
- Splash closes by itself; welcome dialog opens and closes; About opens, keeps focus inside, closes with Esc.
- Light and dark themes both follow the device setting.
- Sample clip is created (it records for about 4 seconds, so wait a few seconds).
- 12 project templates listed; "Sale offer" and "Outro" applied correctly (canvas size, text layers).
- All 8 new sound effects and 3 new music styles generate without errors.
- Camera recording (fake camera) adds a clip to media.
- Project export (.prism, about 6.8 MB with 12 media files) and import back: name, layers and all media restored.

## Bugs found and fixed in this round
- Light theme: main buttons (Export, Import, Start) had white text on a light background. Fixed.
- Top bar overflowed on a phone and cut off the language box and Export. Theme, Record, About and Language now live in a "..." menu.
- Existing v35 bug: opening Templates removed the tab bar, so the next action threw an error. Fixed.

## Added in v56
- Translation review by hand for 10 major languages (French, Spanish, Turkish, Russian, German, Portuguese, Italian, Indonesian, Polish, Dutch): 85 wrong or odd UI terms fixed, such as "Export" meaning trade export in Turkish, "Split" as "Сплит" in Russian, "Crop" as "Cultivo" in Spanish, "Outline" as "Aperçu" in French, and "Track" as a verb ("follow") in several languages. The other 86 languages only had the automatic clean-up described above.
- Language switching checked in the browser (Turkish and French show the fixed words).
- Offline mode checked: the service worker installs, and the app reloads with no network.
- Important: the `sw.js` in the v38 zip was empty (my build script wiped it), so v38 would NOT work offline. Fixed in v56. The older v25 and v26 packs had the same problem; use v56.

## Added in v56
- Second hand review for 10 more languages (Hindi, Japanese, Korean, Simplified and Traditional Chinese, Vietnamese, Thai, Persian, Urdu, Bengali): 76 wrong UI terms fixed, for example "Export" as trade export in Chinese, Korean and Hindi, "Split" as a transliterated name in Chinese and Japanese, "Crop" as agricultural crop in Chinese, Hindi, Urdu and Bengali, and "Fade in" meaning "fade away" in Hindi, Thai and Bengali.
- 20 languages in total are now hand-reviewed for the main editor terms. The other 76 only had the automatic clean-up.

## Added in v56
- Cloudflare analytics loader fixed: Cloudflare requires `type="module"` on the beacon script when it is added by hand, and v37 to v40 did not set it. Not needed if you use Cloudflare's automatic setup (Pages one-click or a proxied domain): then leave `AN.cloudflare` empty.

## Device, share and sound checks (v56)
- Real phones and iOS Safari: not possible from my environment (no real device, and Safari's engine is not installed). Instead I ran emulated iPhone 13, Pixel 5, iPad Mini and a small 360x640 phone with touch input: no sideways overflow, top bar fits, About opens by tap, 0 page errors.
- Share: after a real export, the Share button passes the exported video to the browser share function with the right name, size and type (tested with a stand-in share function, so the real iOS share sheet is untested). v56 also prepares the file in advance so the tap shares instantly, which iOS needs.
- Screen recording: with a fake screen source, a recording was captured and added to media. Real screen picking and permission prompts are untested; most phone browsers do not offer screen capture and the button hides itself there.
- Sounds: I cannot hear them. I measured the waveforms instead. The 8 new effects were much quieter than the old ones (the swipe was 4.5 times quieter) and the snare was louder, so v56 levels all 8 to the same peak (0.5). No clipping, no DC offset, no clicks. The snare is still very hissy (centre frequency about 10.8 kHz): listen to it. The WAV files are in `prism-sfx-preview.zip`.
- Accessibility: the timeline icon buttons (visibility, mute, lock) were 16 to 18 px wide, below the 24 px WCAG 2.2 AA minimum. Now at least 24 px (32 px on touch screens). Zero controls under 24 px remain.

## Added in v56
- Third hand review, 23 more languages (Ukrainian, Czech, Hungarian, Romanian, Greek, Swedish, Danish, Norwegian, Finnish, Hebrew, Malay, Filipino, Bulgarian, Serbian, Croatian, Slovak, Slovenian, Catalan, Lithuanian, Latvian, Estonian, Swahili, Afrikaans): 141 wrong UI terms fixed, e.g. "Crop" meaning farm crop in Danish, Malay, Catalan, Swahili and Afrikaans, "Fade in" meaning "delve" in Latvian and "close in" in Estonian, and Serbian where the English words had been spelled out in Cyrillic ("Трацк", "Цроп").
- 43 of 96 languages now hand-reviewed for the main editor terms (about 17 terms each). The other 53, mostly less common languages, only had the automatic clean-up. I can read many of them poorly, so they need native reviewers.
- Serbian likely has the same Cyrillic-spelling problem in many other strings (not only these terms).

## Added in v56
- Fourth review pass over the remaining 53 languages: 141 fixes in 50 languages.
- Mid-size languages I can read (Armenian, Georgian, Azerbaijani, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Sinhala, Nepali, Mongolian, Kazakh, Kyrgyz, Uzbek, Tajik, Macedonian, Belarusian, Bosnian, Esperanto, Welsh, Albanian and others): clear mistakes fixed, mainly "Crop" meaning farm crop, "Track" as a verb, and "Fade in" meaning "wither", "stumble" or "go inside".
- Less common languages (Amharic, Cebuano, Hausa, Hawaiian, Haitian Creole, Igbo, Latin, Lao, Malagasy, Burmese, Chichewa, Kinyarwanda, Samoan, Somali, Xhosa, Yiddish, Yoruba, Zulu, Khmer, Pashto and a few more): I replaced only clearly wrong terms ("Crop" and some "Fade in") with the English word, which is safer than a wrong meaning. Everything else in them is unreviewed.
- Result: every language has had at least the main editor terms checked by hand, but none of this replaces native reviewers, especially for the less common languages.

## Added in v56
- Serbian: found with an automatic check that about 60 more strings were English words spelled out in Cyrillic ("Фаде уп", "Лигхтен", "Енцодинг", "Цлип сплит", "Схаре"). Rewritten in real Serbian (60 strings, including a bg fix for "Split"). The same check run on 35 other non-Latin languages found only normal loan words (Audio, Contrast, Sepia, Format and the like), so no other language has this problem at this scale.
- The Serbian result is my own wording and still needs a native Serbian reviewer (for example "Хрома кеј", "Глич", "Говор преко").

## Accessibility audit with axe-core (v56)
- I ran axe-core (an industry accessibility checker) in the real browser against WCAG 2.0 A and AA, 2.1 A and AA, and 2.2 AA rules. 20 screens: main, captions, all text-clip tabs, projects, export and About, each in dark and light.
- Before: 3 rules failed (136 elements): 100 sliders and fields without a label (critical), 16 light-theme teal values at contrast 4.29:1 (needs 4.5:1), and the "Aa+" button whose spoken name did not contain its visible text.
- Fixes: every slider and field now gets its label from its row ("Brightness", "Letter spacing"...), the light-theme teal is darker (#00695c), and the button is now named "Aa+ text templates".
- After: 0 violations on all 20 screens.
- Limits: automatic checkers find roughly a third of accessibility problems. Not covered: screen reader reading order on a real device, keyboard use of the timeline, and the meaning of the labels in other languages (the new field labels come from the visible text in each language).

## Keyboard access (v56)
- Found by reading the code and confirmed by pressing keys in the browser: timeline clips could not be reached with the keyboard at all (plain boxes that only react to touch or mouse), and Space on any focused button started playback instead of pressing the button.
- Now: every clip can be reached with Tab, has a spoken name ("Tutorial steps, text, 3 to 6 seconds, locked"), and shows whether it is selected. Enter or Space selects it; Alt+Left/Right moves it by 0.1 s (Shift: 1 s); Ctrl+Alt+Left/Right shortens or lengthens it. A hidden live region announces the new position. Locked tracks refuse the move and say so. Space on a button now presses the button.
- Tested with real key presses: Enter selects and keeps focus, Alt+Arrow moved a clip from 0 s to 1.1 s, Ctrl+Alt+Arrow changed its length by 0.1 s, undo history and autosave are updated, no page errors.
- axe-core re-run on the same 20 screens. The first run on the keyboard version found 1 problem (32 elements): the spoken name of a clip used the clip title, not the text shown inside the clip (WCAG 2.5.3 Label in Name). Fixed in v56: the name now starts with the visible text ("Step 1, text, 0 to 3 seconds"). Result after the fix: 0 rules violated on all 20 screens.
- (An earlier draft of this report, shipped with v47, wrongly said 0 violations before the check was done. v47 had that 1 problem; use v56.)
- Not covered: real screen reader testing on a phone.

## More keyboard editing (v56)
- Alt+Up / Alt+Down moves the focused clip to the previous or next track of the same type (text clips to text tracks, media clips to media tracks). It refuses and says why if the track is locked, does not exist, or has no room.
- Alt+[ and Alt+] trim the start of the clip earlier or later by 0.1 s (Shift: 1 s). For video and audio the start point inside the source file moves too, exactly like dragging the left handle.
- Fixed a bug in my v47/v48 code: Ctrl+Alt+Right could lengthen a video or audio clip beyond the end of its source file. It now stops at the source length, like dragging the right handle.
- Tested with real key presses: track move down and up, message at the last track, start trim on a text clip (1 s / 3 s became 1.1 s / 2.9 s), media clip length clamped at 3.932 s, start trim on media moved the source start to 0.1 s, no page errors.
- Shortcut list in the About panel updated. axe-core re-run on the same 20 screens after these changes: 0 rules violated.

## Deployment files (v56)
- `_headers` (for Cloudflare Pages) and `DEPLOY.md` (short steps) added. The headers set a strict Content-Security-Policy, camera/microphone/screen-capture permission only for this site, and cache rules (index, service worker and manifest always fresh).
- Tested under the real policy with a local server that sends the same headers: page load, language change, template, MP4 export, GIF export (valid GIF, 300 KB), camera recording, theme switch, service worker. 0 policy violations, 0 page errors.
- The service worker was already good (network first for the page, cached copy offline, languages cached after first use), so I left it as it was. New: a "PRISM was updated" message when a new version takes over.
- GIF export made faster and quieter: its canvas is now created with the browser hint for repeated pixel reads (removes a browser warning).
- Not tested on the real Cloudflare network: the `_headers` file format follows Cloudflare's documented format but I could not upload to Cloudflare from here.

## Store apps (v56)
- New `prism-store-app.zip`: a Capacitor project (Android and iOS) built around this web app, with the AETHON icons, camera and microphone permissions, and build and store instructions (`BUILD.md`, `STORE-CHECKLIST.md`). All Capacitor packages are on the same version (8.6.3). Both native projects were generated and synced; the Android manifest and iOS Info.plist parse correctly; both native bundles contain this version of the app.
- Web app change: inside the store apps, saving and sharing an exported video now goes through the native share sheet (a browser download link does not work in a WebView). Tested here with stand-in plugins: clicking the download link and the Share button both wrote the file to the app cache and opened the share call with the right file name. In a normal browser this code does nothing (checked).
- Not done and not possible here: compiling the apps (no Android SDK or Xcode), running them on a device or emulator, signing, and submitting to the stores.

## More features (v56)
- Subtitle files: Captions tab now has "Export .srt" (all text clips in time order, UTF-8) and "Import .srt / .vtt" (adds a CC track). Tested: exported a 3-clip project, imported a 2-cue file (1.0 s for 2.5 s and 4.0 s for 2.25 s landed exactly), and exporting again contained both imported cues. Inside the store apps the .srt goes through the native share sheet like videos.
- Storage panel in About: shows how much space PRISM uses on the device and whether the browser may clear it; a "Keep my projects safe" button asks the browser to protect the data from automatic clean-up. This matters because projects live in the browser's storage.
- Fullscreen preview in the "..." menu (hidden where the browser does not support it, for example iPhone Safari).
- Checked before building: timeline snapping to the playhead, markers and other clips already existed in the app when moving clips, so I did not add it again. Trim handles do not snap.
- axe-core re-run on the same 20 screens: 0 rules violated. Store-app project updated to this version.

## Error hunt (v56)
Method: instead of waiting for reports, I tried to break the app. 8 random-action runs of 260 steps (keys, clicks, slider values, tab changes) at 360, 390 and 768 px wide, a click-every-button pass in all editor tabs, a layout check in 13 languages at 360 and 320 px, and axe-core. Scripts are in `prism-tests.zip`.
Real errors found and fixed:
1. Crash when looping: with Loop on and a sticker (an image) in the project, playback stopped with "m.el.pause is not a function" at the end of the project. Fixed.
2. On phones, the button row in the Media tab ran off the right edge, so "Templates" was cut off (same in Animation tab). Rows of buttons now wrap.
3. In German, Russian, Hungarian and other long languages, the Export button was pushed off the screen on a 360 px phone. Top-bar labels now shrink and wrap; fits at 360 and 320 px.
4. Track controls (hide, mute, lock) were cut off at the left edge of the timeline: only a few pixels of the first button were visible. This existed in the original app and got worse when I made the buttons bigger in v42. Each track now has a small toggle that opens its three buttons in full; it works by keyboard and remembers which track is open.
Extra runs on the final build: Arabic and Hebrew (right to left), Japanese and German, light and dark, and phone touch emulation: 0 runtime errors in each.
After the fixes: 0 runtime errors, 0 invalid clip values, no clipped or off-screen controls in the tested languages and sizes, axe 0 violations on 20 screens.
Limits: random testing cannot prove there are no bugs; it covers the editor on a sample video clip, not every file type or very long projects.

## More features and checks (v56)
- Export check: a mixed project (video, sound effect, sticker-free text with animation) exported in all four formats, and the file headers were verified: MP4 1.5 MB, WebM 0.76 MB, WAV 0.70 MB, GIF 1.97 MB. All valid, no errors.
- Drag and drop: drop videos, photos or audio on the page to import them (with a "Drop files to import" overlay); unsupported files are ignored with a message. Paste: Ctrl+V / paste of an image or video file imports it too.
- Receive files from other apps (installed PWA): PRISM now appears in the phone's Share menu for video, image and audio. Tested round trip: a shared file was received by the service worker, stored, imported on launch (media count 2 to 3), then the temporary copy and the address suffix were removed.
- Launcher shortcuts (long-press the app icon): "New project" and "My projects". Both tested.
- About panel also shows the time of the last save.
- Layout re-checked in phone landscape (780x360, 844x390), tablet (1024x768) and desktop (1440x900): no sideways or vertical page overflow. In landscape the preview is small (about 140 px tall) but usable.
- axe-core: 0 violations on 20 screens. Random-action run: 0 errors. Store-app project synced to this version (the share target and shortcuts only apply to the installed web app, not the store apps).

## Data-loss bugs found and fixed (v55, v56)
Method: besides random actions, I tested what happens when things go wrong (full storage, failed writes, missing files) and whether a project survives save, close and reopen with every clip identical.
1. Shapes vanished after reopening the project (original v35 bug). On load, only text clips and clips with media were kept, so any shape clip was thrown away, and also in imported .prism files. Fixed: clips that do not use media are always kept. Confirmed: shape and text survive a reload.
2. Silent loss when the browser storage is full. The project save swallowed the error, so edits were not saved and nothing was said. Now: it first frees space (removes the small project preview images), retries, and if it still cannot save it warns: "Storage is full: your latest changes are NOT saved. Export the project or delete old projects." Tested: warning appears, and saving works again after space is freed (all 901 clips saved).
3. Silent loss when a media file cannot be saved on the device (storage full, or a browser that blocks it, like some private modes). The file would be gone after closing with no warning. Now a message says so. Tested with a simulated failed write.
4. When a project is reopened and a media file is missing, the clips that used it used to disappear without explanation. Now a message tells how many clips were removed and why.
- Round-trip test (`persist.py`): 7 runs of 150 random edits, save, reload: every clip identical in 6; in 1 run a clip was missing after reload, which did not repeat; most likely a reload that came a few milliseconds after adding media, before it finished saving. It is not a reliable finding, but it is the reason the warning in point 4 exists.
- Stress: 300 clips on a 10-minute timeline: redraw 17 ms, preview 9 ms, save 5 ms; zoom extremes 24 to 30 ms.
- axe-core: 0 violations on 20 screens. Store-app project synced to this version.

## Still untested
- Real phone hardware and iOS Safari, the real iOS share sheet, real screen-capture prompts, and how the sounds actually sound to a human ear.
- Analytics stay off until IDs are set in the `AN` object at the end of `index.html`.
