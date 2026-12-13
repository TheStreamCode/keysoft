import type { TextStyle } from 'react-native';

import { FONT_FAMILIES, FONT_FAMILY_BY_WEIGHT } from './fonts';
import { AppTheme } from './theme';
import type { Theme } from './theme';

export type TypographyVariant = keyof typeof AppTheme.typography;

/**
 * Converts a typography token into a React Native text style.
 * Tokens intentionally store `size`/`weight` so they stay platform agnostic;
 * screens should consume this helper instead of spreading the raw token.
 *
 * The weight selects a bundled static family rather than relying on synthetic
 * bolding, which renders differently across Android, iOS and web.
 */
export function textStyle(variant: TypographyVariant, color?: string): TextStyle {
  const token = AppTheme.typography[variant];

  return {
    fontFamily: FONT_FAMILY_BY_WEIGHT[token.weight] ?? FONT_FAMILIES.sansRegular,
    fontSize: token.size,
    lineHeight: token.lineHeight,
    letterSpacing: token.letterSpacing,
    ...(color ? { color } : {}),
  };
}

export const DesignSystem = {
  spacing: AppTheme.spacing,
  typography: AppTheme.typography,
  /** Preferred way to build text styles from the type scale. */
  text: textStyle,
  fonts: AppTheme.fonts,
  borderRadius: AppTheme.borderRadius,
  radii: AppTheme.radii,
  iconSizes: AppTheme.iconSizes,
  layout: AppTheme.layout,
  motion: AppTheme.motion,
  state: AppTheme.stateLayer,
  shadows: AppTheme.shadows,
  elevation: AppTheme.elevation,
  components: AppTheme.components,
  zIndex: AppTheme.zIndex,
  accessibility: AppTheme.accessibility,
};

export type DesignSystemType = typeof DesignSystem;
export type { Theme };
