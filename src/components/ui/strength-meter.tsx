import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { DesignSystem } from '../../constants/designSystem';
import { useTheme } from '../../contexts/ThemeContext';

interface StrengthMeterProps {
  /** Normalized strength from 0 (empty) to 4 (excellent). */
  score: number;
  /** Optional token color; derived from the score when omitted. */
  color?: string;
  label?: string;
  variant?: 'signal' | 'bar';
  showLabel?: boolean;
  style?: StyleProp<ViewStyle>;
}

const SIGNAL_HEIGHTS = [6, 10, 14, 18] as const;

/**
 * Non-color-only password strength indicator.
 *
 * `signal` is the compact card variant: four ascending bars, so the number of
 * filled bars communicates strength without relying on color. `bar` is the
 * reading variant used in detail and generator screens.
 */
export function StrengthMeter({
  score,
  color,
  label,
  variant = 'bar',
  showLabel = false,
  style,
}: StrengthMeterProps) {
  const { theme } = useTheme();
  const normalized = Math.max(0, Math.min(4, Math.round(score)));
  const tokenColor =
    color ??
    (normalized >= 4
      ? theme.colors.success
      : normalized === 3
        ? theme.colors.info
        : normalized === 2
          ? theme.colors.warning
          : theme.colors.error);

  if (variant === 'signal') {
    return (
      <View accessibilityLabel={label} accessibilityRole="image" style={[styles.signal, style]}>
        {SIGNAL_HEIGHTS.map((height, index) => {
          const isFilled = index < normalized;
          return (
            <View
              key={height}
              style={[
                styles.signalBar,
                {
                  height,
                  backgroundColor: isFilled ? tokenColor : theme.colors.border,
                },
              ]}
            />
          );
        })}
      </View>
    );
  }

  return (
    <View style={[styles.barGroup, style]}>
      <View style={styles.barTrack}>
        {Array.from({ length: 4 }).map((_, index) => {
          const isFilled = index < normalized;
          return (
            <View
              key={index}
              style={[
                styles.barSegment,
                { backgroundColor: isFilled ? tokenColor : theme.colors.border },
              ]}
            />
          );
        })}
      </View>
      {showLabel && label ? (
        <Text style={[styles.barLabel, { color: tokenColor }]}>{label}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  signal: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 18,
  },
  signalBar: {
    width: 3,
    borderRadius: DesignSystem.radii.pill,
  },
  barGroup: { flex: 1, minWidth: 0, gap: DesignSystem.spacing.xs },
  barTrack: {
    flexDirection: 'row',
    gap: DesignSystem.spacing.xs,
  },
  barSegment: {
    flex: 1,
    height: 6,
    borderRadius: DesignSystem.radii.pill,
  },
  barLabel: {
    ...DesignSystem.text('caption'),
  },
});

export default StrengthMeter;
