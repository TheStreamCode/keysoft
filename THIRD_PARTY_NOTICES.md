# Third-Party Notices

Keysoft includes open-source dependencies. The inventory below records the direct runtime dependencies resolved for Keysoft 3.3.6. Transitive packages and their license files remain available in the package distribution and lockfile.

Unless noted otherwise, these direct dependencies are licensed under the MIT License:

- Expo and Expo modules: `expo`, `@expo/metro-runtime`, `@expo/vector-icons`, `expo-asset`, `expo-build-properties`, `expo-clipboard`, `expo-constants`, `expo-crypto`, `expo-document-picker`, `expo-file-system`, `expo-font`, `expo-image-picker`, `expo-local-authentication`, `expo-localization`, `expo-navigation-bar`, `expo-notifications`, `expo-screen-capture`, `expo-secure-store`, `expo-sharing`, `expo-status-bar`, `expo-system-ui`, and `expo-updates`.
- React and React Native: `react`, `react-dom`, `react-native`, `react-native-argon2`, `react-native-gesture-handler`, `react-native-keyboard-aware-scroll-view`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-web`, and `react-native-worklets`.
- Navigation and UI: `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/stack`, `@react-navigation/bottom-tabs`, and `@react-native-community/slider`.
- Storage and utilities: `@react-native-async-storage/async-storage`, `crypto-js`, and `zod`.

`typescript` is licensed under Apache-2.0.

## Fonts

The app bundles IBM Plex Sans and IBM Plex Mono as local font assets:

- `assets/fonts/IBMPlexSans-Regular.ttf`, `IBMPlexSans-Medium.ttf`,
  `IBMPlexSans-SemiBold.ttf`, `IBMPlexSans-Bold.ttf`
- `assets/fonts/IBMPlexMono-Regular.ttf`, `IBMPlexMono-Medium.ttf`

Copyright © 2017 IBM Corp. with Reserved Font Name "Plex". Licensed under the
SIL Open Font License, Version 1.1. The full license text ships with the app in
`assets/fonts/OFL.txt`.

The authoritative versions are recorded in `bun.lock`. Each dependency's own package metadata and distributed license text control if this summary differs from the dependency distribution.

## Artwork

The default profile avatar (`assets/default-avatar.png`) is original artwork supplied by
the project owner for Keysoft. It is not a third-party asset and adds no license
obligation.
