import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { DEFAULT_AVATAR_SOURCE } from '../constants/avatar';
import { DesignSystem } from '../constants/designSystem';
import { useTheme } from '../contexts/ThemeContext';

interface ProfileAvatarProps {
  name?: string;
  uri?: string;
  size?: number;
  testID?: string;
}

/**
 * Circular avatar with a bundled default.
 *
 * A missing, empty or broken custom URI falls back to the neon default; the
 * letter initial is only a last resort if the bundled asset itself cannot be
 * decoded. The default artwork already draws its own ring, so it renders
 * without the themed border used for custom photos.
 */
export function ProfileAvatar({ name, uri, size = 40, testID }: ProfileAvatarProps) {
  const { theme } = useTheme();
  const [failedUri, setFailedUri] = React.useState<string | null>(null);
  const [hasDefaultFailed, setHasDefaultFailed] = React.useState(false);
  const initial = name?.trim().charAt(0).toUpperCase() || 'K';
  const borderRadius = size / 2;

  const hasCustomUri = Boolean(uri && uri.trim().length > 0);
  const showCustomImage = hasCustomUri && failedUri !== uri;
  const showDefaultImage = !showCustomImage && !hasDefaultFailed;

  return (
    <View
      accessibilityLabel={name}
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: showCustomImage ? theme.colors.chipBackground : 'transparent',
          borderColor: theme.colors.chipBorder,
          borderWidth: showCustomImage ? 1 : 0,
        },
      ]}
      testID={testID}
    >
      {showCustomImage ? (
        <Image
          fadeDuration={140}
          onError={() => setFailedUri(uri ?? null)}
          resizeMode="cover"
          source={{ uri }}
          style={{ width: size, height: size, borderRadius }}
          testID={testID ? `${testID}-image` : undefined}
        />
      ) : showDefaultImage ? (
        <Image
          onError={() => setHasDefaultFailed(true)}
          resizeMode="cover"
          source={DEFAULT_AVATAR_SOURCE}
          style={{ width: size, height: size, borderRadius }}
          testID={testID ? `${testID}-image` : undefined}
        />
      ) : (
        <Text
          style={[
            styles.initial,
            { color: theme.colors.primary, fontSize: Math.max(12, Math.round(size * 0.34)) },
          ]}
        >
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: DesignSystem.fonts.mainBold, letterSpacing: -0.2 },
});
