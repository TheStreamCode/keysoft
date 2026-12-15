# Release Guide

## Release Readiness Checklist

Current source release: Keysoft 3.3.5, Android build target versionCode 137. Play Console
remains authoritative for the current production version; verify it before submitting. EAS
remote versioning remains authoritative for Android builds.

The latest published release, Keysoft 3.3.5 (versionCode 137), shipped privacy notice document
version 3.2 and completed the privacy and Google Play alignment (reset removes notification
history and custom avatar files). Current `main` keeps package version 3.3.5 while preparing
the corrected privacy notice, document version 3.3 dated 15 December 2026: exports are always
password-encrypted in the KS1-PW1 format and the app offers no plaintext export option. The
in-app notice is synchronized with the public policy at `https://mikesoft.it/keysoft-policy/`;
the English policy at `https://mikesoft.it/en/keysoft-policy/` is also live (both verified
HTTP 200). The policy explicitly states that no personal data is sold or shared for
advertising or marketing, and README/release links use the canonical policy URL. iOS remains a
cloud-simulator compatibility target and is not an App Store release target.

Before preparing a release:

- `bun run verify` passes (format, typecheck, lint, coverage-enabled tests, and `expo-doctor`).
- `bun run deps:audit` has no critical finding; remaining high/moderate/low transitive advisories are reviewed against the supported Expo toolchain. The current set is limited to build, lint and test tooling; review it again after each Expo SDK upgrade.
- `bunx expo export --platform android --output-dir C:\tmp\keysoft-android-export` passes.
- `bunx expo export --platform ios --output-dir C:\tmp\keysoft-ios-export` passes.
- Architecture and i18n regression tests are included in the passing test run.
- The bundled font assets (`assets/fonts/IBMPlexSans-*.ttf`, `IBMPlexMono-*.ttf`) and the
  default avatar (`assets/default-avatar.png`) are present in the exported bundles.
- The design-system contrast and responsive tests pass, and `docs/design/ui-ux-review.md`
  reflects the current screens and states.
- The default avatar renders with no custom image, and Settings > Edit profile > Change
  avatar > Use default avatar restores it and removes the stored custom file.
- Android permissions match `app.config.js` and native Android configuration.
- The generated release build uses `proguard-android-optimize.txt`, `minifyEnabled true`, `shrinkResources true`, and `android.r8.optimizedResourceShrinking=true`.
- The generated release build still includes the Argon2 keep rules required by native password login.
- No local secrets, keystores, certificates, or environment files are staged or tracked.
- Public repository checklist has been reviewed when preparing public GitHub visibility.
- Backup import/export still works with encrypted payloads.
- Biometric login behavior is verified on a physical Android device when possible.
- Privacy text discloses that `INTERNET` is used for Expo/EAS updates only, not vault sync.
- The public privacy policy URLs return HTTP 200 over HTTPS without login: the canonical page is `https://mikesoft.it/keysoft-policy/`, and the English policy at `https://mikesoft.it/en/keysoft-policy/` is also live. Keep the Play Console listing pointed at the Italian canonical URL. Verify both URLs before every submission: the site is deployed separately from this repository.
- The in-app notice is reachable at Settings > Privacy Policy and links to the public policy; it discloses that KeySoft does not sell or share personal data for advertising or marketing, and matches the Data safety declarations.
- The in-app and public Mikesoft Keysoft policies show the same fixed policy revision (document version 3.3, 15 December 2026), dedicated `info@mikesoft.it` privacy contact (with `support@mikesoft.it` for support), implemented permissions/features, always-encrypted KS1-PW1 exports, Android release status, and iOS simulator-only boundary.
- The published policy carries the same data-deletion section as the in-app notice. Google Play mandates a deletion path only for apps that create accounts, which Keysoft does not, so this disclosure is voluntary and easy to drop by accident.
- Reset app removes Keysoft-owned AsyncStorage keys including the notification history, persisted custom profile avatar files, and SecureStore keys.
- Contact details are read from `src/constants/contact.ts`; no screen or dictionary carries its own copy of the privacy or support address or the site.
- The compact Settings layout exposes email Support, Privacy Policy, Open source and legal, and GitHub Sponsors.
- Settings > Support opens a `mailto:` intent directly and copies the address when the intent is refused. Do not reintroduce a `Linking.canOpenURL` gate: package visibility makes it report false on Android 11+ unless the `mailto` scheme is declared in `<queries>`.
- Launcher, Android adaptive, splash, web favicon, and onboarding all use the original Keysoft shield-and-eye artwork; no obsolete alternate logo is packaged.
- Verify Settings > Open source and legal while offline: it identifies Keysoft as Apache-2.0 and displays the complete bundled license. Confirm source, notices, and trademark links.
- Validate password login, iPad split view, Dynamic Type, VoiceOver, backup import/export, and auto-lock in the iOS cloud simulator. Face ID and other hardware-backed behavior remain outside simulator coverage.
- Review the pre-build security/UI audit trail (`docs/pre-build-security-ui-review.md`), `docs/design/ui-ux-review.md`, and recent release notes in `docs/releases/`; all blocking findings are remediated or explicitly accepted.

## Versioning

Application version data is maintained in:

- `package.json`
- `app.config.js`
- Android native configuration where applicable

For the 3.3.5 source release, `app.config.js` uses `version: "3.3.5"`,
`android.versionCode: 137`, and an iOS simulator baseline of `ios.buildNumber: "1"`. The local
value mirrors the target for manifest visibility but does not control the EAS counter. Because
EAS Update uses the `appVersion` runtime policy, this release uses native runtime 3.3.5. The
3.3.5 build targets remote versionCode 137. Play Console remains authoritative for the current
production version; verify it before submitting. The production workflow increments the remote
Android value on every build and submits the matching app bundle to Google Play.

Read the current remote value with
`bunx eas-cli build:version:get --platform android --profile production --non-interactive`
instead of assuming the baseline.

When changing Android permissions or update behavior, keep `app.config.js`, EAS profiles, and generated native configuration in sync.

## Android Build

Development uses Expo Go:

```bash
bun run android
```

Expo health check:

```bash
bunx expo-doctor
```

Build artifacts are created on expo.dev through EAS, not through local Gradle:

```bash
bun run build:android:preview
bun run build:android:production
```

These commands upload the project to expo.dev. Do not start them until the release checklist is complete and the upload has been explicitly approved.

### Build from GitHub

The Android workflow runs for a matching version tag or manual dispatch. It uploads the
project to Expo and therefore requires explicit approval before it is run. A release tag
already starts the production build; do not launch the local production-build command as
well unless intentionally replacing a missing or failed workflow run.

## iOS Cloud Simulator Testing

Run the local JavaScript bundle check before using EAS:

```bash
bunx expo export --platform ios --output-dir C:\tmp\keysoft-ios-export
```

For browser-based simulator validation without paid Apple enrollment, follow [iOS Testing Without Apple Hardware](ios-testing.md). After explicit approval for the external upload, create the simulator artifact with:

```powershell
bun run build:ios:simulator
```

The artifact can then be tested in Appetize. App Store signing, submission metadata, and publication are intentionally outside the release workflow.

### Google Play Submission

The production EAS workflow is the normal release path. A matching version tag builds the
Android app bundle and submits it to Google Play as a **draft** with EAS Submit. The
`after_submit` hook then runs `scripts/play-release-notes.mjs`, which adds the Play Store
release notes and promotes the draft to a completed production release. A release without
valid notes stays in draft and the workflow fails.

The workflow needs these EAS project environment variables in `production`:

- `GOOGLE_SERVICE_ACCOUNT_JSON`: the Google service account key, stored as a secret.
- `GOOGLE_SERVICE_ACCOUNT_KEY_PATH`: a temporary path where the workflow writes the key.

EAS Submit also needs the same service account assigned under the Android application
identifier in the project credentials.

Play Store release notes are written for a non-technical audience and live in
`store/play/release-notes/<version>/` as `it-IT.txt` and `en-US.txt`, one short paragraph per
language, at most 500 characters each. Keep `CHANGELOG.md` technical for GitHub readers; the
Play Store text is separate. See
[`store/play/release-notes/README.md`](../store/play/release-notes/README.md) for the format
and examples.

The manual fallback is:

```bash
bun run submit:android:production
```

It uses the same draft submit profile and still requires the matching release notes before the
release can be promoted. Do not run it while the tag-triggered workflow is in progress.

The production EAS workflow normally runs for every matching version tag. When
backfilling a GitHub tag for an artifact that is already built and published,
put `[eas skip]` in the tagged commit message to prevent a duplicate cloud
build.

Release validation for the KDF path must be performed on an EAS/native build. Expo Go uses the PBKDF2 fallback because it cannot load the Argon2 native module.

Before approving a release build that touches KDF or native dependency configuration, confirm the generated Android project includes the Argon2 ProGuard keep rules inserted by `plugins/withArgon2ProGuard.js`, especially `com.poowf.argon2` for `react-native-argon2` v4.

### Android Release Optimization

`expo-build-properties` enables release minification and resource shrinking. `plugins/withAndroidReleaseOptimization.js` then selects `proguard-android-optimize.txt` and enables the optimized resource shrinker available in the current AGP 9.2.1 toolchain shipped by Expo SDK 58 / React Native 0.88.2. Do not override AGP independently of Expo and React Native; upgrade it only through a supported Expo SDK toolchain.

The Google Play edge-to-edge and bitmap recommendations are dependency-level static findings in the current React Native/Fresco/Glide binary. Keysoft already avoids status/navigation bar color setters on Android 15+, uses safe-area layouts, and does not download profile images from the network. Reassess these findings after supported Expo/React Native upgrades, but do not fork native dependencies or add another image loader solely to hide a scanner recommendation.

For release validation, generate Android native files in a temporary copy and confirm:

- `android/app/build.gradle` selects `proguard-android-optimize.txt`.
- Release minification and resource shrinking are enabled.
- `android/gradle.properties` contains `android.r8.optimizedResourceShrinking=true` once.
- `android/app/proguard-rules.pro` retains the Argon2 package rules.
- The EAS build produces `mapping.txt` and completes native PIN login in an internal-test installation.

## Android 16/17 And Google Play

### API Levels

- `compileSdkVersion` is 37 (Android 17) because the Expo SDK 58 / React Native 0.88 toolchain
  compiles against it.
- `targetSdkVersion` is 36 (Android 16). Google Play requires new apps and updates to target
  API 36 from 31 August 2026; Keysoft is already compliant.
- Targeting API 37 is not required yet. Do not raise `targetSdkVersion` until both the Play
  requirement and the supported Expo SDK move.

### 16 KB Page Size

Google Play blocks updates without 16 KB-aligned native libraries from 1 February 2027.
Current status:

- `argon2kt` 1.6.0, used by `react-native-argon2` 4.0.0, already has `p_align 0x4000` on every
  ABI.
- Expo modules and the React Native libraries used by Keysoft set
  `ANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON` where applicable.
- Verify the final release artifact before every Play submission:
  - Open the AAB/APK in Android Studio APK Analyzer and inspect `lib/<abi>/*.so` alignment, or
    run `check_elf_alignment.sh` from the Android NDK on the unpacked native libraries.
  - Run `zipalign -c -P 16 4 <artifact>.apk` on the generated APK.
- Record the result with the release. This repository does not build the AAB locally; the
  check runs against the EAS artifact.

### Edge-to-edge And Adaptive Layouts

- Edge-to-edge is mandatory for apps targeting API 36 and is no longer configurable in Expo
  SDK 58. Keysoft uses safe-area-aware layouts; verify on a physical Android 16 device that
  headers, bottom navigation, dialogs, sheets and the PIN keypad respect system bars and
  display cutouts.
- Keep `resizeableActivity: true`. Verify phone, tablet, foldable and split-screen layouts;
  content must not be clipped and dialogs must remain reachable.

### Predictive Back

- Expo SDK 58 defaults `android:enableOnBackInvokedCallback` to `false` unless
  `android.predictiveBackGestureEnabled` is true. The app keeps the temporary Android 16
  opt-out explicit in `app.config.js`.
- Before enabling it, test back navigation on a physical Android 16 device: system back
  gesture preview, modal dismissal, nested navigation, and the lock/logout flows. Enabling
  predictive back without that test can change gesture behavior on supported devices.

### Google Play Console Declarations

These are manual Play Console steps and cannot be verified from the repository:

- **Data safety:** mandatory. The form must match the privacy policy and the submitted
  artifact; do not declare a blanket "no collection" unless the form and policy are aligned.
  The policy discloses that Expo Updates may receive device/platform information, randomized
  update tokens, app/build/runtime versions, IP and request metadata, errors, performance
  metrics and update interactions. Evaluate and declare "Device or other IDs" and "App info
  and performance" (diagnostics) for Expo Updates as applicable, together with the local-only
  vault and no-account model.
- **Privacy policy:** Google Play requires an active, publicly accessible HTTPS page without
  login, linked both from the store listing and from within the app. The canonical public URL
  is `https://mikesoft.it/keysoft-policy/` (`PRIVACY_POLICY_URL` in `src/constants/contact.ts`).
  Keep the URL registered in Play Console pointed at that Italian canonical page. The English
  policy at `https://mikesoft.it/en/keysoft-policy/` is also live; both URLs were verified
  HTTP 200. Keep the in-app notice (document version 3.3, 15 December 2026) and public policy
  aligned with always-encrypted KS1-PW1 exports, implemented permissions and update behavior,
  and keep the text consistent with the Data safety form and User Data policy: no sale of
  personal data, accurate disclosure of Expo Updates technical data, no misleading claims.
- **App access:** all functionality is available after the local PIN is created; there is no
  account or login service to provide to reviewers. Describe the local unlock flow in the
  declaration.
- **Content rating, target audience, ads:** complete the questionnaires and keep them current.
  The app has no ads and no account system.
- **Photo/video permissions:** `READ_MEDIA_IMAGES`, `READ_MEDIA_VIDEO` and `READ_MEDIA_AUDIO`
  are blocked. The legacy `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE` entries come from
  `expo-image-picker` camera capture on Android 9 and older and are capped at
  `maxSdkVersion` 32.
- **AAB and 64-bit:** upload an Android App Bundle with 64-bit native libraries and keep Play
  App Signing enabled.
- **Public website contact:** the public policy lists `info@mikesoft.it`, matching the in-app
  privacy contact, while product support remains `support@mikesoft.it`. Keep both addresses
  and the public policy in sync with `src/constants/contact.ts`.

The Play Console declarations are release gates, not code changes. A release is not complete
until the Data safety form, app access, content rating and target audience declarations match
the submitted artifact.

## Permissions Policy

Merged Android permissions in the release manifest:

Allowed/expected:

- `INTERNET` for Expo/EAS update delivery only; no vault sync or remote secret transport.
- `CAMERA` for camera-based capture.
- `POST_NOTIFICATIONS` for Android 13+ local notifications.
- `VIBRATE` for local notification feedback.
- `USE_BIOMETRIC` and `USE_FINGERPRINT` for device biometric unlock.
- `RECEIVE_BOOT_COMPLETED` for `expo-notifications` rescheduling.
- `ACCESS_NETWORK_STATE` for update delivery.
- `DETECT_SCREEN_CAPTURE` for screenshot detection and secure-screen behavior.
- `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE` with `maxSdkVersion="32"` for camera
  capture on Android 9 and older. These are retained from `expo-image-picker`; do not remove
  them while that flow supports older devices.

Blocked:

- `READ_MEDIA_IMAGES`
- `READ_MEDIA_VIDEO`
- `READ_MEDIA_AUDIO`
- `RECORD_AUDIO`
- `SYSTEM_ALERT_WINDOW`

Prefer Android Photo Picker or explicit user-selected file access instead of broad media permissions.

## Backup Compatibility

Encrypted backups use `KS1-PW1`. Release testing should cover:

- Export encrypted backup.
- Import encrypted backup with the correct password.
- Reject encrypted backup with the wrong password.
- Reject malformed JSON backup.
- Reject backup objects with invalid password or note shape.
- Reject backup files whose size is missing or exceeds 10 MiB before reading them.
- Verify that a failed batched import leaves both password and note collections unchanged.

## Security Regression Checks

Before release, confirm these invariants:

- `saveBiometricKey` and `getBiometricKey` are used only for SecureStore-backed biometric unlock and never logged.
- Argon2 vault metadata (`memory > 0`) fails with an explicit native-KDF error if the native module is unavailable.
- Argon2 timeout surfaces as a KDF timeout diagnostic, not as a generic invalid PIN.
- PIN setup and PIN change reuse the key derived while creating the master-key verifier instead of running an extra KDF pass for the same new PIN.
- PIN setup refuses to overwrite an existing verifier and removes a newly created verifier if initial database setup fails.
- A committed PIN change remains committed if biometric refresh or cleanup fails; failures before verifier persistence roll encrypted data back to the previous key.
- No `Math.random` usage exists under `src`.
- Backup export does not call `Crypto.encrypt(jsonData, exportPassword)`.
- Backup import does not decrypt with `Crypto.decrypt(parsedData.data, importPassword)`.
- Plaintext legacy arrays are re-encrypted when loaded with an active key.

Suggested command:

```bash
rg "Math\.random|Crypto\.encrypt\(jsonData|Crypto\.decrypt\(parsedData\.data" src
```

The command should return no matches.

## UI/UX Regression Checks

Before release, manually smoke test on Expo Go and on the EAS preview build:

- Unlock, auto-lock, logout, cold-start biometric unlock, biometric invalidation fallback, and PIN change after biometrics are enabled.
- Create, edit, delete, search, and copy password records.
- Create, edit, delete, and search secure notes.
- Open and dismiss notification history, alerts, destructive confirmations, loading dialogs, bottom sheets, and toasts. Confirm a dialog opened from a sheet appears above the interface and that canceling restores the expected workflow.
- Confirm loading and confirmation dialog dimming extends beneath the Android navigation bar with no undimmed strip at the bottom of the screen.
- Pick a profile photo, save it, reload the app, lock/log out, and confirm the same avatar is visible on unlock, vault, and settings screens. Canceling profile edits must keep the previously saved image.
- Verify automatic light/dark appearance and responsive layout at compact-phone, tall-phone, landscape/tablet, and narrow split-view sizes without clipped content or full-height compact dialogs.
- Open Vault Health at compact widths and with long translations; confirm the percentage remains inside the summary card and weak, reused, and expired findings match the stored credentials.
- Confirm the original Keysoft shield appears without distortion on onboarding, launcher/adaptive icon, splash, and favicon.
- Navigate icon-only controls with TalkBack where possible.
- Confirm touch targets remain comfortable on smaller Android screens.
- Switch Italian/English/system language and confirm core notification, alert, and settings labels remain localized.
- Enable reduced motion and confirm transitions remain usable without relying on animation to convey state.

## Documentation Updates

For significant changes, update:

- `README.md`
- `CHANGELOG.md`
- Relevant files under `docs/`
- `AGENTS.md` when contributor workflow, release, security, or tooling rules change.
