# Store submission checklist (check each store's current rules; they change)

## Both stores
- Privacy policy page on your site (required). Say plainly: PRISM edits on the device, projects and media stay on the phone, camera and microphone are used only when the user records, no account. If you turn on analytics, say so and name the service.
- App name PRISM, short description, full description, category (Video Players & Editors), support email, screenshots (several phone sizes; real screens of the editor, a template, export).
- Age rating questionnaire: no user-generated content shared inside the app, no purchases, no ads.

## Google Play
- Data safety form: no data collected or shared (change this if analytics is on).
- Upload the signed `.aab`. Check Play Console for the current target API requirement and for the testing requirement for new personal developer accounts (closed testing before production).

## App Store
- App Privacy ("nutrition label"): Data Not Collected (change this if analytics is on).
- Camera and microphone texts are already in `Info.plist`; keep the wording honest.
- Review risk: Apple rejects apps that are only a website in a frame (guideline 4.2). In the review notes, explain the native features: works fully offline from bundled files, camera and microphone recording, native save and share sheet, on-device video export. Add a short demo video if asked.
