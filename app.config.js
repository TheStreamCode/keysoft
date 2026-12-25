module.exports = {
  name: 'Keysoft',
  slug: 'keysoft',
  version: '3.3.6',
  scheme: 'keysoft',
  orientation: 'default', // Supports both portrait and landscape
  userInterfaceStyle: 'automatic',
  updates: {
    url: 'https://u.expo.dev/9d2d2679-63b2-47d7-bd9d-e620a2231f60',
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  icon: './assets/icon.png', // Original Keysoft shield icon
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#FFFFFF',
    dark: {
      image: './assets/splash-icon.png',
      backgroundColor: '#161826',
    },
  },
  assetBundlePatterns: ['**/*'],
  // ios: {
  //   supportsTablet: true,
  //   bundleIdentifier: "it.mikesoft.keysoft",
  //   buildNumber: "1",
  //   infoPlist: {
  //     NSFaceIDUsageDescription: "This app uses Face ID to protect access to your passwords",
  //   },
  // },
  ios: {
    supportsTablet: true, // Explicit iPad support
    bundleIdentifier: 'it.mikesoft.keysoft',
    buildNumber: '1',
    infoPlist: {
      NSFaceIDUsageDescription: 'This app uses Face ID to protect access to your passwords',
      UIRequiresFullScreen: false, // Allows Split View and Slide Over on iPad
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
      ],
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FFFFFF',
    },
    package: 'it.mikesoft.keysoft',
    versionCode: 138,
    permissions: [
      'INTERNET',
      'USE_BIOMETRIC',
      'USE_FINGERPRINT',
      'CAMERA',
      'POST_NOTIFICATIONS',
      'VIBRATE',
    ],
    // Block unnecessary permissions that may be added automatically
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_MEDIA_AUDIO',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
    allowBackup: false,
    // Support multiple screen sizes
    resizeableActivity: true, // Supporta multi-window mode su Android
    // Explicit tablet and TV support
    supportsTablet: true,
    // Android TV configuration
    isTVExperiment: false, // Not a TV-first app, but compatible
    // Intent filters per deep linking
    intentFilters: [
      {
        action: 'VIEW',
        data: {
          scheme: 'keysoft',
        },
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
    // Android 15+: the app uses Expo system UI modules and safe-area layouts.
    // React Native may retain compatibility references to deprecated bar-color APIs.
    softwareKeyboardLayoutMode: 'pan',
    // Android 16 still allows the temporary opt-out. Enabling predictive back changes
    // the system back animation and gesture handling, so it needs a physical Android 16
    // device test before this flips to true.
    predictiveBackGestureEnabled: false,
    // 16 KB page size: Google Play requires 16 KB-aligned native libraries for updates
    // from 1 February 2027. Expo SDK 58 modules and argon2kt 1.6.0 are already aligned;
    // verify the final AAB before release (see docs/development.md).
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
    eas: {
      projectId: '9d2d2679-63b2-47d7-bd9d-e620a2231f60',
    },
  },
  plugins: [
    'expo-asset',
    'expo-status-bar',
    'expo-font',
    [
      'expo-build-properties',
      {
        android: {
          // Compile against Android 17 (API 37) for the SDK 58/RN 0.88 toolchain;
          // target Android 16 (API 36), required by Google Play for new apps and
          // updates since 31 August 2026.
          compileSdkVersion: 37,
          targetSdkVersion: 36,
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          useLegacyPackaging: false,
        },
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission:
          "Consenti a Keysoft di utilizzare Face ID per proteggere l'accesso alle tue password.",
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          "L'app accede alle foto solo per permetterti di scegliere un'immagine del profilo personale.",
      },
    ],
    'expo-localization',
    'expo-system-ui',
    [
      'expo-navigation-bar',
      {
        enforceContrast: false,
      },
    ],
    'expo-secure-store',
    'expo-sharing',
    './plugins/withOptionalAndroidFeatures.js',
    './plugins/withArgon2ProGuard.js',
    './plugins/withAndroidReleaseOptimization.js',
  ],
  extra: {
    eas: {
      projectId: '9d2d2679-63b2-47d7-bd9d-e620a2231f60',
    },
  },
  platforms: ['ios', 'android', 'web'],
  // scheme: "keysoft"
};
