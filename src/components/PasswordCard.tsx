import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DesignSystem } from '../constants/designSystem';
import { getCategoryColor } from '../constants/categories';
import { Password } from '../models/Password';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAlert } from '../contexts/AlertContext';
import ClipboardService from '../services/utils/clipboardService';
import Logger from '../utils/logger';
import { calculatePasswordStrength } from '../utils/passwordUtils';
import { MotionPressable } from './ui/motion';
import { StrengthMeter } from './ui/strength-meter';

interface PasswordCardProps {
  password: Password;
  onPress: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  categoryColor?: string;
}

const categoryIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  favorites: 'star-outline',
  email: 'mail-outline',
  social: 'people-outline',
  business: 'briefcase-outline',
  banking: 'card-outline',
  shopping: 'cart-outline',
  gaming: 'game-controller-outline',
  music: 'musical-notes-outline',
  other: 'key-outline',
};

const PasswordCard = React.memo(({ password, onPress, categoryColor }: PasswordCardProps) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { notify } = useAlert();
  const strength = useMemo(() => calculatePasswordStrength(password.password), [password.password]);
  const icon = categoryIcons[password.category || 'other'] || categoryIcons.other;
  const accent =
    categoryColor ||
    (password.category ? getCategoryColor(password.category) : theme.colors.primary);
  const strengthLabel = strength.label ? t(strength.label) : t('strength');

  const handleCopyToClipboard = useCallback(async () => {
    try {
      await ClipboardService.copyToClipboard(
        password.password,
        t('password_copied_custom', { title: password.title }),
        30,
      );
      notify(t('password_copied_custom', { title: password.title }), 'success');
    } catch (error) {
      Logger.error('Unable to copy credential password', error);
      notify(t('copy_error_generic'), 'error');
    }
  }, [notify, password.password, password.title, t]);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.backgroundElevated,
          borderColor: theme.colors.divider,
        },
      ]}
    >
      <View style={[styles.categoryRule, { backgroundColor: accent }]} />
      <MotionPressable
        accessibilityLabel={`${password.title}, ${password.username}, ${t('strength')} ${strengthLabel}`}
        accessibilityRole="button"
        onPress={() => onPress(password.id)}
        style={styles.cardMain}
      >
        <View style={[styles.icon, { backgroundColor: theme.colors.backgroundMuted }]}>
          <Ionicons name={icon} size={DesignSystem.iconSizes.sm} color={theme.colors.primary} />
        </View>

        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.colors.text }]}>
            {password.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[DesignSystem.text('caption'), { color: theme.colors.textSecondary }]}
          >
            {password.username}
          </Text>
        </View>

        <StrengthMeter
          label={strengthLabel}
          score={strength.score}
          style={styles.strengthSignal}
          variant="signal"
        />
      </MotionPressable>
      <MotionPressable
        accessibilityLabel={t('copy_password_card')}
        accessibilityRole="button"
        onPress={() => void handleCopyToClipboard()}
        style={[styles.copyButton, { backgroundColor: theme.colors.backgroundMuted }]}
      >
        <Ionicons
          name="copy-outline"
          size={DesignSystem.iconSizes.sm}
          color={theme.colors.textSecondary}
        />
      </MotionPressable>
    </View>
  );
});

PasswordCard.displayName = 'PasswordCard';

const styles = StyleSheet.create({
  card: {
    minHeight: 76,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: DesignSystem.radii.large,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: DesignSystem.spacing.s,
    overflow: 'hidden',
  },
  categoryRule: {
    alignSelf: 'stretch',
    width: 3,
    marginVertical: DesignSystem.spacing.m,
    borderRadius: 2,
    opacity: 0.6,
  },
  cardMain: {
    flex: 1,
    minWidth: 0,
    minHeight: 76,
    paddingLeft: DesignSystem.spacing.m,
    paddingVertical: DesignSystem.spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: DesignSystem.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: DesignSystem.spacing.m,
  },
  copy: { flex: 1, minWidth: 0 },
  title: { ...DesignSystem.text('label'), fontFamily: DesignSystem.fonts.mainSemiBold },
  strengthSignal: {
    marginLeft: DesignSystem.spacing.s,
    marginRight: DesignSystem.spacing.m,
  },
  copyButton: {
    width: DesignSystem.layout.touchTarget.minimum,
    height: DesignSystem.layout.touchTarget.minimum,
    borderRadius: DesignSystem.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PasswordCard;
