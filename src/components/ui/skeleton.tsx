import React from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { DesignSystem } from '../../constants/designSystem';
import { useTheme } from '../../contexts/ThemeContext';
import { usePrefersReducedMotion } from './motion';

interface SkeletonBlockProps {
  width?: number | `${number}%`;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Decorative loading block; hidden from assistive technology. */
export function SkeletonBlock({ width = '100%', height, radius, style }: SkeletonBlockProps) {
  const { theme } = useTheme();
  const isReducedMotion = usePrefersReducedMotion();
  const [opacity] = React.useState(() => new Animated.Value(0.55));

  React.useEffect(() => {
    if (isReducedMotion) {
      opacity.setValue(0.7);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: DesignSystem.motion.durations.long,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: DesignSystem.motion.durations.long,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isReducedMotion, opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: radius ?? DesignSystem.radii.small,
          backgroundColor: theme.colors.skeleton,
          opacity,
        },
        style,
      ]}
    />
  );
}

interface SkeletonRowProps {
  lines?: number;
}

/** A single 72pt card placeholder used by list screens. */
export function SkeletonRow({ lines = 2 }: SkeletonRowProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.row, { borderColor: theme.colors.divider }]}>
      <SkeletonBlock height={40} radius={DesignSystem.radii.medium} width={40} />
      <View style={styles.copy}>
        <SkeletonBlock height={14} width="62%" />
        {lines > 1 ? <SkeletonBlock height={11} style={styles.secondLine} width="42%" /> : null}
      </View>
      <SkeletonBlock height={32} radius={DesignSystem.radii.medium} width={32} />
    </View>
  );
}

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.list} testID="skeleton-list">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonRow key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    borderRadius: DesignSystem.radii.large,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: DesignSystem.spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.m,
  },
  copy: { flex: 1, gap: DesignSystem.spacing.s },
  secondLine: { marginTop: DesignSystem.spacing.xxs },
  list: { gap: DesignSystem.spacing.m, paddingTop: DesignSystem.spacing.xs },
});
