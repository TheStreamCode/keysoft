import { Easing, Platform } from 'react-native';
import { FONT_FAMILIES } from './fonts';
import { BREAKPOINTS, LAYOUT, TOUCH_TARGET, WINDOW_METRICS } from './layout';

// === Palette ==============================================================
// Nocturne Sharpened: one cobalt accent over porcelain (light) or ink (dark)
// neutral surfaces. Hairlines and tonal surfaces replace stacked cards.
const palette = {
  // Brand Colors (Cobalt)
  primary: {
    50: '#eef2fe',
    100: '#dfe7fd',
    200: '#c5d3fb',
    300: '#9db5f7',
    400: '#6e8ff0',
    500: '#3f6be6',
    600: '#2456d6',
    700: '#1b44b0',
    800: '#18398f',
    900: '#17306f',
    950: '#0f1e45',
  },
  // Compatibility alias: interactive accents intentionally stay in one blue family.
  accent: {
    50: '#eef2fe',
    100: '#dfe7fd',
    200: '#c5d3fb',
    300: '#9db5f7',
    400: '#6e8ff0',
    500: '#3f6be6',
    600: '#2456d6',
    700: '#1b44b0',
    800: '#18398f',
    900: '#17306f',
  },
  // Neutrals: porcelain to ink, with a faint cool undertone.
  slate: {
    25: '#f8f9fb',
    50: '#f3f4f7',
    100: '#eaedf2',
    200: '#d8dde6',
    300: '#c3cad5',
    400: '#9aa3b2',
    500: '#6d7583',
    600: '#565e6c',
    700: '#3b4250',
    800: '#262d38',
    900: '#161a22',
    950: '#0e1117',
  },
  success: '#0b7a55',
  error: '#c62828',
  warning: '#a15c00',
  info: '#1d4ed8',
};

const baseFonts = {
  /** UI family, regular weight. */
  main: FONT_FAMILIES.sansRegular,
  mainMedium: FONT_FAMILIES.sansMedium,
  mainSemiBold: FONT_FAMILIES.sansSemiBold,
  mainBold: FONT_FAMILIES.sansBold,
  /** Secrets, PINs, entropy and license text. */
  secure: FONT_FAMILIES.monoRegular,
  secureMedium: FONT_FAMILIES.monoMedium,
  /** Platform fallback if the bundled files ever fail to load. */
  fallback: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
  sizes: {
    xsmall: 11,
    small: 12,
    medium: 14,
    large: 16,
    xlarge: 20,
    xxlarge: 26,
    display: 32,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

/**
 * Type scale. `lineHeight` values are aligned to the 4pt grid and `letterSpacing`
 * is negative for display sizes and slightly positive for small labels.
 */
const typography = {
  display: { size: 34, lineHeight: 42, weight: '700', letterSpacing: -0.7 },
  headline: { size: 26, lineHeight: 32, weight: '600', letterSpacing: -0.4 },
  title: { size: 20, lineHeight: 28, weight: '600', letterSpacing: -0.2 },
  titleLarge: { size: 22, lineHeight: 28, weight: '600', letterSpacing: -0.3 },
  subtitle: { size: 18, lineHeight: 24, weight: '600', letterSpacing: -0.1 },
  body: { size: 16, lineHeight: 24, weight: '400', letterSpacing: 0 },
  bodySmall: { size: 14, lineHeight: 20, weight: '400', letterSpacing: 0 },
  label: { size: 14, lineHeight: 20, weight: '500', letterSpacing: 0.1 },
  labelSmall: { size: 12, lineHeight: 16, weight: '500', letterSpacing: 0.2 },
  caption: { size: 12, lineHeight: 16, weight: '400', letterSpacing: 0.2 },
  micro: { size: 11, lineHeight: 14, weight: '500', letterSpacing: 0.3 },
  button: { size: 15, lineHeight: 20, weight: '600', letterSpacing: 0.1 },
};

/** 4pt spacing grid. Legacy names are preserved for existing screens. */
const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  huge: 64,
};

const borderRadius = {
  none: 0,
  xs: 6,
  small: 8,
  medium: 12,
  large: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
};

const iconSizes = {
  xs: 16,
  sm: 18,
  md: 22,
  lg: 28,
  xl: 36,
};

const layout = {
  breakpoints: {
    ...BREAKPOINTS,
    // Legacy aliases kept for callers that still speak in device categories.
    phone: BREAKPOINTS.compact,
    tablet: BREAKPOINTS.medium,
    tv: BREAKPOINTS.large,
  },
  windowMetrics: WINDOW_METRICS,
  contentMaxWidth: WINDOW_METRICS.large.contentMaxWidth,
  horizontalGutter: WINDOW_METRICS.compact.gutter,
  sectionGap: spacing.xxl,
  cardGap: spacing.m,
  maxReadableWidth: LAYOUT.maxReadableWidth,
  maxFormWidth: LAYOUT.maxFormWidth,
  maxAuthWidth: LAYOUT.maxAuthWidth,
  listItemMinHeight: LAYOUT.listItemMinHeight,
  touchTarget: TOUCH_TARGET,
};

const motion = {
  durations: {
    instant: 0,
    fastest: 80,
    fast: 120,
    short: 160,
    medium: 220,
    long: 320,
  },
  easing: {
    standard: Easing.bezier(0.2, 0, 0, 1),
    emphasized: Easing.bezier(0.05, 0.7, 0.1, 1),
    decelerate: Easing.out(Easing.cubic),
  },
};

const stateLayer = {
  hover: 0.04,
  focus: 0.12,
  pressed: 0.1,
  dragged: 0.16,
  disabled: 0.38,
};

/** Minimum interactive sizes; compact controls must still reach 44pt. */
const componentHeights = {
  button: { sm: TOUCH_TARGET.minimum, md: TOUCH_TARGET.comfortable, lg: TOUCH_TARGET.large },
  input: { md: TOUCH_TARGET.comfortable, lg: TOUCH_TARGET.large },
  iconButton: TOUCH_TARGET.comfortable,
  listItem: LAYOUT.listItemMinHeight,
  chip: 36,
  topBar: 64,
};

const zIndex = {
  header: 10,
  floatingAction: 20,
  modal: 30,
  toast: 40,
};

const accessibility = {
  minimumTouchTarget: TOUCH_TARGET.minimum,
  comfortableTouchTarget: TOUCH_TARGET.comfortable,
  normalTextContrast: 4.5,
  largeTextContrast: 3,
  /** Cap used for dense chrome where unbounded font scaling breaks layout. */
  maxFontSizeMultiplier: 1.35,
};

// === Surfaces Definition (The Core of the Look) ===========================

const darkSurfaces = {
  level0: '#0e1117',
  level1: '#161a22',
  level2: '#1c212b',
  level3: '#222834',
  overlay: 'rgba(6, 9, 14, 0.9)',
};

const lightSurfaces = {
  level0: '#f3f4f7',
  level1: '#ffffff',
  level2: '#ffffff',
  level3: '#eaedf2',
  overlay: 'rgba(20, 23, 38, 0.42)',
};

const gradientsDark = {
  hero: ['#161a22', '#1c212b'],
  accent: ['#6e8ff0', '#9db5f7'],
};

const gradientsLight = {
  hero: ['#f3f4f7', '#ffffff'],
  accent: ['#2456d6', '#6e8ff0'],
};

// Modern Shadows (softer and more diffused than the previous elevation set)
const darkShadows =
  Platform.OS === 'web'
    ? {
        small: { boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.28)', elevation: 2 },
        medium: {
          boxShadow: '0 6px 16px -4px rgba(0, 0, 0, 0.36), 0 2px 6px -2px rgba(0, 0, 0, 0.2)',
          elevation: 6,
        },
        large: {
          boxShadow: '0 16px 32px -8px rgba(0, 0, 0, 0.42), 0 6px 12px -4px rgba(0, 0, 0, 0.24)',
          elevation: 12,
        },
      }
    : {
        small: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.28,
          shadowRadius: 2,
          elevation: 2,
        },
        medium: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.34,
          shadowRadius: 16,
          elevation: 6,
        },
        large: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 16 },
          shadowOpacity: 0.42,
          shadowRadius: 32,
          elevation: 12,
        },
      };

const lightShadows =
  Platform.OS === 'web'
    ? {
        small: { boxShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.06)', elevation: 1 },
        medium: {
          boxShadow:
            '0 6px 16px -4px rgba(15, 23, 42, 0.12), 0 2px 6px -2px rgba(15, 23, 42, 0.06)',
          elevation: 3,
        },
        large: {
          boxShadow:
            '0 16px 32px -8px rgba(15, 23, 42, 0.16), 0 6px 12px -4px rgba(15, 23, 42, 0.08)',
          elevation: 10,
        },
      }
    : {
        small: {
          shadowColor: palette.slate[700],
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 2,
          elevation: 1,
        },
        medium: {
          shadowColor: palette.slate[700],
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 3,
        },
        large: {
          shadowColor: palette.slate[700],
          shadowOffset: { width: 0, height: 16 },
          shadowOpacity: 0.16,
          shadowRadius: 32,
          elevation: 10,
        },
      };

const createTheme = (mode: 'dark' | 'light') => {
  const isDark = mode === 'dark';
  const surfaces = isDark ? darkSurfaces : lightSurfaces;
  const gradients = isDark ? gradientsDark : gradientsLight;
  const shadows = isDark ? darkShadows : lightShadows;
  const onPrimary = isDark ? '#0a1020' : '#ffffff';

  const colors = {
    // Brand
    primary: isDark ? '#7fa3ff' : '#2456d6',
    primaryLight: isDark ? '#9db5f7' : '#3f6be6',
    primaryDark: isDark ? '#3f6be6' : '#1b44b0',
    onPrimary,
    primaryContainer: isDark ? 'rgba(127, 163, 255, 0.16)' : '#e4ebfc',
    onPrimaryContainer: isDark ? '#dfe7fd' : '#17306f',

    accent: isDark ? '#8fb4ff' : '#2456d6',
    accentLight: isDark ? '#a9c4ff' : '#3f6be6',
    accentDark: isDark ? '#6e8ff0' : '#1b44b0',

    // Backgrounds
    background: surfaces.level0,
    backgroundMuted: isDark ? '#222834' : '#eaedf2',
    backgroundLight: isDark ? '#1c212b' : '#ffffff',
    backgroundElevated: surfaces.level1,
    backgroundSunken: isDark ? '#0b0e13' : '#eaedf2',
    surfaceMuted: isDark ? '#1c212b' : '#eaedf2',

    // Typography
    text: isDark ? '#eceef3' : '#141821',
    textSecondary: isDark ? '#a6adba' : '#565e6c',
    textTertiary: isDark ? '#8b93a1' : '#646c7a',
    textDisabled: isDark ? '#6b7482' : '#9aa3b2',
    textLight: '#ffffff',
    textDark: palette.slate[950],

    // Status (mode-specific so text stays readable on both themes)
    error: isDark ? '#ff8a8a' : '#c62828',
    success: isDark ? '#4ade9b' : '#0b7a55',
    warning: isDark ? '#f6c15a' : '#a15c00',
    info: isDark ? '#8fb4ff' : '#1d4ed8',
    errorSoft: isDark ? 'rgba(255, 138, 138, 0.14)' : 'rgba(198, 40, 40, 0.08)',
    successSoft: isDark ? 'rgba(74, 222, 155, 0.14)' : 'rgba(11, 122, 85, 0.08)',
    warningSoft: isDark ? 'rgba(246, 193, 90, 0.16)' : 'rgba(161, 92, 0, 0.08)',
    infoSoft: isDark ? 'rgba(143, 180, 255, 0.14)' : 'rgba(29, 78, 216, 0.08)',
    focusRing: isDark ? '#9db5f7' : '#2456d6',

    // Components
    card: surfaces.level1,
    border: isDark ? '#2e3541' : '#d8dde6',
    borderStrong: isDark ? '#3d4654' : '#c3cad5',
    divider: isDark ? '#262d38' : '#e3e7ed',
    skeleton: isDark ? '#222834' : '#e6e9ef',

    // Inputs
    inputBackground: isDark ? '#161a22' : '#ffffff',
    inputBorder: isDark ? '#3a424f' : '#c9d0db',
    inputText: isDark ? '#eceef3' : '#141821',

    // Alerts/Modals
    alertBackground: isDark ? '#1c212b' : '#ffffff',
    alertText: isDark ? '#eceef3' : '#141821',
    alertInputBackground: isDark ? '#0e1117' : '#f3f4f7',
    alertInputText: isDark ? '#eceef3' : '#141821',
    alertInputPlaceholder: isDark ? '#6b7482' : '#6d7583',

    // System
    statusBar: isDark ? 'light-content' : 'dark-content',
    navigationBar: surfaces.level0,
    splashBackground: surfaces.level0,

    // Controls
    switchTrackOn: isDark ? '#7fa3ff' : '#2456d6',
    switchTrackOff: isDark ? '#3b4250' : '#c3cad5',
    switchThumbOn: isDark ? '#0a1020' : '#ffffff',
    switchThumbOff: '#ffffff',

    // Chips/Tags
    chipBackground: isDark ? 'rgba(127, 163, 255, 0.14)' : '#e4ebfc',
    chipBorder: isDark ? 'rgba(127, 163, 255, 0.42)' : '#b9c8f2',
    chipText: isDark ? '#d7e3ff' : '#17306f',
    chipSelectedBackground: isDark ? '#7fa3ff' : '#2456d6',
    chipSelectedText: onPrimary,

    // Lists
    listItemBackground: isDark ? '#161a22' : '#ffffff',
    listItemSelected: isDark ? 'rgba(127, 163, 255, 0.14)' : '#e4ebfc',

    // Elevation (Manual override)
    elevated: surfaces.level2,
  };

  return {
    mode,
    isDark,
    colors,
    surfaces,
    gradients,
    fonts: baseFonts,
    typography,
    spacing,
    borderRadius,
    radii: borderRadius,
    shadows,
    elevation: shadows,
    layout,
    motion,
    iconSizes,
    stateLayer,
    accessibility,
    components: {
      heights: componentHeights,
      focusRing: `0 0 0 3px ${palette.primary[500]}40`,
    },
    zIndex,
  };
};

export const DarkTheme = createTheme('dark');
export const LightTheme = createTheme('light');
export const AppTheme = DarkTheme; // Default export

export type Theme = typeof AppTheme;
export { palette };
