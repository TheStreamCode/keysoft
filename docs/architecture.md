# Architecture

## Overview

Keysoft is an offline-first React Native application built with Expo. The architecture keeps user data local, separates screen concerns from service logic, and treats encryption and storage as first-class boundaries.

## Runtime Stack

| Layer           | Technology                         |
| --------------- | ---------------------------------- |
| App framework   | Expo SDK 58                        |
| UI runtime      | React Native 0.88.2                |
| Language        | TypeScript, strict mode            |
| Navigation      | React Navigation v7                |
| Package manager | Bun                                |
| Test framework  | Jest, React Native Testing Library |

## Source Layout

```text
src/
  components/        Shared UI, screens primitives, and app chrome
    ui/              Design-system primitives (dialog, sheet, toast, list, keypad)
  constants/         Design tokens, layout metrics, theme, domain constants
  contexts/          Auth, language, theme, and alert state
  hooks/             Complex screen behavior and orchestration
    settings/        Settings workflows split out of the screen component
  locales/           Italian and English translation dictionaries
  models/            Domain interfaces
  navigation/        Stack and tab navigation
  screens/           User-facing screens
  services/          Auth, crypto, storage, import/export, utilities
  utils/             Cross-cutting helpers
```

## Application Boundaries

### Screens

Screens own presentation state and user interactions. They should not implement cryptography, persistence rules, or business validation directly. Complex screen workflows should move into hooks or services.

The presentation layer follows the Nocturne design system, documented in
[design-system.md](design-system.md): semantic light/dark color tokens, a 4pt spacing
grid, a shared type scale, compact outlined controls, bounded responsive content,
four labelled tabs with a separate filled add action above the bar, and copy-first read
views separated from edit forms.
`src/constants/layout.ts` defines the compact/medium/expanded/large window classes
and `useResponsiveLayout` resolves columns, gutters, content widths and landscape
states from them. `ScreenWrapper` owns the horizontal gutter and centered content
width. Shared dialog, bottom-sheet, toast, motion, and PIN-keypad primitives live
under `src/components/ui`; motion honors the operating-system reduced-motion
preference and is limited to opacity and transform effects.

`ProfileAvatar` owns photo rendering across unlock, vault, and settings surfaces. It renders the
bundled neon default `assets/default-avatar.png` when no custom URI is set or a stored image
cannot be decoded, keeping the letter initial only as a last-resort fallback. `KeysoftMark`
renders the canonical shield-and-eye asset in onboarding, matching the launcher, adaptive,
splash, and web artwork configured in `app.config.js`.

The compact Settings layout is the single settings surface. It keeps email support, the in-app privacy notice, open-source notices, and GitHub Sponsors directly reachable; regression tests verify those public actions in the rendered source tree.

Contact details live in `src/constants/contact.ts` and are the only definition of the support address, the privacy address and the Mikesoft site. Support opens a `mailto:` intent and falls back to copying the address, so no screen or dictionary repeats any of these values.

### Overlay Model

- `Dialog` handles app alerts, blocking loading states, and confirmations, including destructive actions.
- `BottomSheet` handles selection lists and contextual workflows that benefit from a mobile sheet.
- `Toast` handles transient success or informational feedback that must not interrupt the current task.
- `AlertContext` orchestrates global dialogs and toasts so screens do not fall back to platform-specific `Alert` or `ToastAndroid` UI.
- When an action inside a bottom sheet requires a confirmation dialog, the sheet closes first. Canceling may reopen it; this avoids competing native modal layers.

All overlays expose modal semantics where appropriate, keep decorative backdrops out of the accessibility tree, and use localized labels for dismiss and action controls.

### Profile Image Lifecycle

The profile editor keeps a selected image as temporary form state. Saving copies a native picked file into application-owned storage, or stores a data URI on web, and then writes the stable reference to user preferences. Canceling leaves the saved avatar unchanged. This prevents temporary picker URIs from disappearing after reload or login.

### Brand Assets

The original Keysoft shield-and-eye artwork is the single app identity:

| Surface          | Source                               |
| ---------------- | ------------------------------------ |
| App launcher     | `assets/icon.png`                    |
| Android adaptive | `assets/adaptive-icon.png`           |
| Splash           | `assets/splash-icon.png`             |
| Web favicon      | `assets/favicon.png`                 |
| Onboarding       | `KeysoftMark` using the splash asset |

Keep these variants visually aligned when changing branding. The Android adaptive icon uses a white background while the splash screen provides separate light and dark backgrounds.

### Contexts

Contexts expose app-wide state and side effects:

- `AuthContext`: authentication status and session lifecycle.
- `LanguageContext`: localization and language selection.
- `ThemeContext`: visual appearance.
- `AlertContext`: app-level dialog and toast orchestration.

Localization dictionaries live in `src/locales` and are loaded by `LanguageContext`. User-visible strings must be added to both Italian and English dictionaries.

### Hooks

Hooks contain complex screen workflows that would otherwise make screen components hard to scan. Settings-specific orchestration lives in `src/hooks/settings`, while `SettingsScreen` keeps presentation and modal composition.

### Services

Services own core behavior:

- `authService`: authentication and master password lifecycle.
- `cryptoService`: key derivation, encryption, decryption, backup payload helpers, password generation.
- `storageService`: encrypted persistence, cache management, migration, preferences.
- `import-export/backupValidation`: validation and normalization of imported backup data.
- `utils/*Service`: notifications, clipboard, auto-lock, screen capture.

### Error Boundary

A top-level error boundary (`src/components/ErrorBoundary.tsx`) wraps the navigator inside the context providers. A render error in any screen shows a recoverable, themed and localized fallback instead of a blank screen, and the failure is logged through the sanitized `Logger`.

## Data Flow

1. The user authenticates with the master password/PIN, or with biometrics if biometric unlock was previously enabled.
2. PIN login uses `CryptoService` to derive a 64-character hex vault key and verify it against the stored master-key verifier. Argon2id uses the OWASP minimum parameters (19 MiB / t = 2). Legacy vaults (PBKDF2 or the old heavy Argon2 parameters) are transparently and non-destructively upgraded to the current parameters after a successful password login.
3. Biometric login asks SecureStore for the stored biometric vault key with device authentication, verifies it against the same master-key verifier, and then loads it into memory.
4. `StorageService` initializes the encrypted vault cache with the active key.
5. `AuthContext` completes the shared post-login pipeline: authentication state, login notification, post-auth migration, notification settings, clipboard timeout, and auto-lock timeout.
6. PIN setup, PIN rotation, and transparent KDF upgrades write a pending recovery record
   before touching the vault, re-encrypt the vault in one batched write, and commit the new
   verifier metadata with a single SecureStore write. A process kill between the vault write
   and the metadata commit is reconciled on the next master-password login; biometric unlock
   waits for that login. If rollback also fails, the session and in-memory key are cleared
   instead of continuing against uncertain storage, and the recovery record is kept so the
   next login can complete the promotion.
7. Whole-collection writes are queued per storage key, encrypted with KS1, persisted to
   AsyncStorage, and only then committed to the decrypted in-memory cache, so two concurrent
   mutations cannot overwrite each other from the same snapshot.
8. Logout and auto-lock clear authentication state and the in-memory key.

## Storage Boundaries

| Storage          | Contents                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| AsyncStorage     | Encrypted passwords, encrypted notes, categories, preferences, notification history (`keysoft_notifications`), and the saved profile-image reference |
| SecureStore      | Master key verifier metadata; optional biometric vault key protected by device authentication                           |
| App-private files | Persisted custom profile avatar files under `Paths.document`                                                           |
| Memory only      | Active vault key and decrypted vault cache                                                                              |

The active vault key must never be written to AsyncStorage or logs. The only persistence exception is biometric unlock: when the user enables biometrics from an authenticated session, `StorageService` stores the current vault key in SecureStore with `requireAuthentication` and device-only keychain accessibility. If that SecureStore item is missing, invalidated, or stale, biometric login disables biometrics and the user must log in with PIN before re-enabling it.

## Auth Failure Diagnostics

`authService` records a sanitized last-failure reason for UI messaging and debug diagnostics. Reasons distinguish cases such as missing master-key metadata, native KDF unavailability, KDF timeout, verifier mismatch, database initialization failure, and missing or invalid biometric key.

Failure reasons must not contain PINs, vault keys, password values, note content, or encrypted payloads.

## Import and Export

Exports are user-initiated and always encrypted in the `KS1-PW1` format; the app offers no
plaintext export option. The `KS1-PW1` payload wraps:

- KDF salt and parameters.
- KS1 ciphertext.
- Version metadata.

Imports are parsed as unknown data and validated before any object reaches `StorageService`.
Validated password and note records are merged by ID, encrypted completely, and committed
through one batched storage mutation so an import cannot persist only one collection.

Imported files and collection sizes are bounded before parsing and persistence. Export passwords and encrypted import payloads are cleared from hook state when their dialogs close, and temporary export files are removed after the platform share flow completes.

## Testing Strategy

The test suite covers:

- Core services.
- Integration user flows.
- Source structure rules for lowercase directories and shared settings hooks.
- Compatibility and responsive behavior.
- Internationalization dictionary parity, placeholder parity, and hardcoded fallback regressions.
- Accessibility regressions for key icon-only controls and touch behavior.
- Large-list performance.
- Security regressions for biometric key handling, backup encryption, plaintext migration, and import validation.
