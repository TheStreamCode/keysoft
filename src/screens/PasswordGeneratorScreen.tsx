import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MotionPressable } from '../components/ui/motion';
import { StrengthMeter } from '../components/ui/strength-meter';
import { Switch as UISwitch } from '../components/ui/switch';
import { DesignSystem } from '../constants/designSystem';
import { useAlert } from '../contexts/AlertContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation';
import { Crypto } from '../services';
import { copyToClipboardWithFeedback } from '../utils/clipboardUtils';
import Logger from '../utils/logger';
import {
  calculatePasswordGeneratorStrength,
  PasswordGeneratorStrengthMap,
} from '../utils/passwordUtils';
import { useResponsiveLayout } from '../utils/responsive';

type PasswordGeneratorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'PasswordGenerator'
>;
type PasswordGeneratorScreenRouteProp = RouteProp<RootStackParamList, 'PasswordGenerator'>;

const PasswordGeneratorScreen: React.FC = () => {
  const navigation = useNavigation<PasswordGeneratorScreenNavigationProp>();
  const route = useRoute<PasswordGeneratorScreenRouteProp>();
  const { onSelect } = route.params || {};
  const { theme } = useTheme();
  const { alert, notify } = useAlert();
  const { t } = useLanguage();
  const layout = useResponsiveLayout();

  const [password, setPassword] = useState('');
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeSimilarCharacters, setExcludeSimilarCharacters] = useState(false);

  const generatePassword = useCallback(() => {
    try {
      if (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) {
        setIncludeLowercase(true);
        return;
      }

      setPassword(
        Crypto.generatePassword(passwordLength, {
          includeUppercase,
          includeLowercase,
          includeNumbers,
          includeSymbols,
          excludeSimilarCharacters,
        }),
      );
    } catch (error) {
      Logger.error('Unable to generate password', error);
      notify(t('password_generation_error'), 'error');
    }
  }, [
    excludeSimilarCharacters,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    includeUppercase,
    passwordLength,
    notify,
    t,
  ]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const handleCopyToClipboard = useCallback(async () => {
    await copyToClipboardWithFeedback(
      password,
      alert,
      {
        successTitle: t('copied'),
        successMessage: t('copied_message'),
        errorTitle: t('error'),
        errorMessage: t('copy_error_message'),
      },
      notify,
    );
  }, [alert, notify, password, t]);

  const passwordStrength = useMemo(() => {
    const labels: PasswordGeneratorStrengthMap = {
      weak: t('weak'),
      medium: t('medium'),
      excellent: t('excellent'),
    };
    const colors: PasswordGeneratorStrengthMap = {
      weak: theme.colors.error,
      medium: theme.colors.warning,
      excellent: theme.colors.success,
    };

    return calculatePasswordGeneratorStrength({
      length: passwordLength,
      includeUppercase,
      includeLowercase,
      includeNumbers,
      includeSymbols,
      labels,
      colors,
    });
  }, [
    includeLowercase,
    includeNumbers,
    includeSymbols,
    includeUppercase,
    passwordLength,
    t,
    theme.colors.error,
    theme.colors.success,
    theme.colors.warning,
  ]);

  const entropyBits = useMemo(() => {
    const poolSize =
      (includeUppercase ? 26 : 0) +
      (includeLowercase ? 26 : 0) +
      (includeNumbers ? 10 : 0) +
      (includeSymbols ? 24 : 0);
    return poolSize > 0 ? Math.round(passwordLength * Math.log2(poolSize)) : 0;
  }, [includeLowercase, includeNumbers, includeSymbols, includeUppercase, passwordLength]);

  const strengthScore =
    passwordStrength.label === t('excellent') ? 4 : passwordStrength.label === t('medium') ? 2 : 1;

  function handleUsePassword() {
    if (onSelect) {
      onSelect(password);
      navigation.goBack();
    } else {
      void handleCopyToClipboard();
    }
  }

  function renderSwitchRow(
    label: string,
    value: boolean,
    onValueChange: (nextValue: boolean) => void,
    isLast = false,
  ) {
    return (
      <View
        style={[
          styles.optionRow,
          !isLast && {
            borderBottomColor: theme.colors.divider,
            borderBottomWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <Text style={[styles.optionLabel, { color: theme.colors.text }]}>{label}</Text>
        <UISwitch accessibilityLabel={label} onValueChange={onValueChange} value={value} />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.header,
            { minHeight: layout.isShortLandscape ? layout.minTouchTarget : layout.headerHeight },
          ]}
        >
          {onSelect ? (
            <MotionPressable
              accessibilityLabel={t('back')}
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={[
                styles.headerButton,
                { width: layout.minTouchTarget, height: layout.minTouchTarget },
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={DesignSystem.iconSizes.md}
                color={theme.colors.textSecondary}
              />
            </MotionPressable>
          ) : null}
          <Text style={[styles.title, { color: theme.colors.text }]}>{t('tab_generator')}</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.passwordPanel,
              {
                backgroundColor: theme.colors.backgroundElevated,
                borderColor: theme.colors.divider,
              },
            ]}
          >
            <Text selectable style={[styles.passwordText, { color: theme.colors.text }]}>
              {password}
            </Text>
            <StrengthMeter
              label={passwordStrength.label}
              score={strengthScore}
              style={styles.strengthMeter}
            />
            <Text style={[styles.strengthText, { color: theme.colors.textSecondary }]}>
              {t('password_strength_entropy', {
                strength: passwordStrength.label,
                bits: entropyBits,
              })}
            </Text>
          </View>

          <View style={styles.actions}>
            <MotionPressable
              accessibilityRole="button"
              onPress={generatePassword}
              style={[
                styles.actionButton,
                { backgroundColor: theme.colors.primaryContainer, borderColor: 'transparent' },
              ]}
            >
              <Ionicons
                name="refresh"
                size={DesignSystem.iconSizes.xs}
                color={theme.colors.primary}
              />
              <Text style={[styles.actionText, { color: theme.colors.primary }]}>
                {t('regenerate')}
              </Text>
            </MotionPressable>
            <MotionPressable
              accessibilityRole="button"
              onPress={() => void handleCopyToClipboard()}
              style={[
                styles.actionButton,
                {
                  backgroundColor: theme.colors.backgroundElevated,
                  borderColor: theme.colors.divider,
                },
              ]}
            >
              <Ionicons
                name="copy-outline"
                size={DesignSystem.iconSizes.xs}
                color={theme.colors.textSecondary}
              />
              <Text style={[styles.actionText, { color: theme.colors.text }]}>{t('copy')}</Text>
            </MotionPressable>
          </View>

          <View style={styles.options}>
            <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
              {t('options')}
            </Text>
            <View style={[styles.lengthBlock, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.lengthHeading}>
                <Text style={[styles.optionLabel, { color: theme.colors.text }]}>
                  {t('password_length')}
                </Text>
                <Text style={[styles.lengthValue, { color: theme.colors.primary }]}>
                  {passwordLength}
                </Text>
              </View>
              <Slider
                accessibilityLabel={t('password_length')}
                accessibilityValue={{ min: 8, max: 32, now: passwordLength }}
                maximumTrackTintColor={theme.colors.border}
                maximumValue={32}
                minimumTrackTintColor={theme.colors.primary}
                minimumValue={8}
                onValueChange={setPasswordLength}
                step={1}
                style={styles.slider}
                thumbTintColor={theme.colors.primary}
                value={passwordLength}
              />
              <View style={styles.sliderLabels}>
                <Text style={[styles.sliderLabel, { color: theme.colors.textTertiary }]}>8</Text>
                <Text style={[styles.sliderLabel, { color: theme.colors.textTertiary }]}>32</Text>
              </View>
            </View>

            {renderSwitchRow(t('uppercase'), includeUppercase, setIncludeUppercase)}
            {renderSwitchRow(t('lowercase'), includeLowercase, (value) => {
              if (value || includeUppercase || includeNumbers || includeSymbols)
                setIncludeLowercase(value);
            })}
            {renderSwitchRow(t('numbers'), includeNumbers, setIncludeNumbers)}
            {renderSwitchRow(t('symbols'), includeSymbols, setIncludeSymbols)}
            {renderSwitchRow(
              t('exclude_similar'),
              excludeSimilarCharacters,
              setExcludeSimilarCharacters,
              true,
            )}
          </View>

          {onSelect ? (
            <MotionPressable
              accessibilityRole="button"
              onPress={handleUsePassword}
              style={[styles.useButton, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={[styles.useButtonText, { color: theme.colors.onPrimary }]}>
                {t('use_this_password')}
              </Text>
            </MotionPressable>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.s,
  },
  headerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -DesignSystem.spacing.s,
  },
  title: {
    ...DesignSystem.text('headline'),
  },
  scrollContent: { paddingBottom: DesignSystem.spacing.xxl },
  passwordPanel: {
    borderRadius: DesignSystem.radii.large,
    borderWidth: StyleSheet.hairlineWidth,
    padding: DesignSystem.spacing.l,
    minHeight: 136,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordText: {
    ...DesignSystem.text('title'),
    fontFamily: DesignSystem.fonts.secure,
    letterSpacing: 0,
    textAlign: 'center',
  },
  strengthMeter: { width: '100%', marginTop: DesignSystem.spacing.l },
  strengthText: {
    ...DesignSystem.text('caption'),
    marginTop: DesignSystem.spacing.s,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    gap: DesignSystem.spacing.s,
    marginTop: DesignSystem.spacing.s,
  },
  actionButton: {
    flex: 1,
    minHeight: DesignSystem.layout.touchTarget.minimum,
    borderWidth: 1,
    borderRadius: DesignSystem.radii.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: DesignSystem.spacing.s,
  },
  actionText: {
    ...DesignSystem.text('label'),
  },
  options: { marginTop: DesignSystem.spacing.xl },
  sectionLabel: {
    ...DesignSystem.text('labelSmall'),
    marginBottom: DesignSystem.spacing.xs,
  },
  lengthBlock: {
    paddingVertical: DesignSystem.spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lengthHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionLabel: {
    ...DesignSystem.text('label'),
    flex: 1,
  },
  lengthValue: {
    ...DesignSystem.text('title'),
    fontVariant: ['tabular-nums'],
  },
  slider: { width: '100%', height: 34, marginTop: DesignSystem.spacing.xs },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -DesignSystem.spacing.xs,
  },
  sliderLabel: {
    ...DesignSystem.text('caption'),
    fontVariant: ['tabular-nums'],
  },
  optionRow: {
    minHeight: DesignSystem.layout.listItemMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
  },
  useButton: {
    minHeight: DesignSystem.layout.touchTarget.comfortable,
    borderRadius: DesignSystem.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: DesignSystem.spacing.l,
  },
  useButtonText: {
    ...DesignSystem.text('button'),
  },
});

export default PasswordGeneratorScreen;
