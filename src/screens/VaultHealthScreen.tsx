import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';

import { DesignSystem } from '../constants/designSystem';
import { Theme } from '../constants/theme';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Password } from '../models/Password';
import { RootStackParamList } from '../navigation';
import { Storage } from '../services';
import {
  analyzeVaultHealth,
  VaultHealthIssue,
  VaultHealthKind,
  VaultHealthSummary,
} from '../services/vault-health/vaultHealthService';
import Logger from '../utils/logger';
import { useResponsiveLayout } from '../utils/responsive';
import { MotionPressable } from '../components/ui/motion';
import { SkeletonBlock, SkeletonRow } from '../components/ui/skeleton';

type HealthFilter = 'all' | VaultHealthKind;

const EMPTY_SUMMARY: VaultHealthSummary = {
  total: 0,
  weak: 0,
  reused: 0,
  expired: 0,
  affected: 0,
  status: 'good',
  issues: [],
  evaluatedAt: 0,
};

const VaultHealthScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'VaultHealth'>>();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const layout = useResponsiveLayout();
  const styles = React.useMemo(() => createStyles(theme), [theme]);
  const [passwords, setPasswords] = React.useState<Password[]>([]);
  const [summary, setSummary] = React.useState<VaultHealthSummary>(EMPTY_SUMMARY);
  const [filter, setFilter] = React.useState<HealthFilter>('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);

  const loadHealth = React.useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const loadedPasswords = await Storage.getAllPasswords();
      setPasswords(loadedPasswords);
      setSummary(analyzeVaultHealth(loadedPasswords));
    } catch (error) {
      Logger.error('VaultHealthScreen: Unable to analyze vault health', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadHealth();
    }, [loadHealth]),
  );

  const passwordsById = React.useMemo(
    () => new Map(passwords.map((password) => [password.id, password])),
    [passwords],
  );
  const visibleIssues = React.useMemo(
    () =>
      filter === 'all'
        ? summary.issues
        : summary.issues.filter((issue) => issue.kinds.includes(filter)),
    [filter, summary.issues],
  );
  const securePercentage =
    summary.total === 0
      ? 100
      : Math.round(((summary.total - summary.affected) / summary.total) * 100);
  const statusColor =
    summary.status === 'good'
      ? theme.colors.success
      : summary.status === 'critical'
        ? theme.colors.error
        : theme.colors.warning;

  const filterOptions: { id: HealthFilter; label: string; count: number }[] = [
    { id: 'all', label: t('vault_health_filter_all'), count: summary.affected },
    { id: 'weak', label: t('vault_health_filter_weak'), count: summary.weak },
    { id: 'reused', label: t('vault_health_filter_reused'), count: summary.reused },
    { id: 'expired', label: t('vault_health_filter_expired'), count: summary.expired },
  ];

  const renderIssue = React.useCallback(
    ({ item }: { item: VaultHealthIssue }) => {
      const password = passwordsById.get(item.passwordId);
      if (!password) return null;

      return (
        <MotionPressable
          onPress={() =>
            navigation.navigate('PasswordDetail', { passwordId: password.id, mode: 'view' })
          }
          style={styles.issueRow}
          accessibilityRole="button"
          accessibilityLabel={`${password.title}, ${item.kinds
            .map((kind) => t(`vault_health_kind_${kind}`))
            .join(', ')}`}
        >
          <View style={[styles.issueIcon, { backgroundColor: `${statusColor}14` }]}>
            <Ionicons name="shield-outline" size={DesignSystem.iconSizes.md} color={statusColor} />
          </View>
          <View style={styles.issueCopy}>
            <Text style={styles.issueTitle} numberOfLines={1}>
              {password.title}
            </Text>
            <Text style={styles.issueSubtitle} numberOfLines={2}>
              {item.kinds.map((kind) => t(`vault_health_kind_${kind}`)).join(' · ')}
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={DesignSystem.iconSizes.md}
            color={theme.colors.textTertiary}
          />
        </MotionPressable>
      );
    },
    [navigation, passwordsById, statusColor, styles, t, theme.colors.textTertiary],
  );

  const header = (
    <View style={styles.headerContent}>
      <View style={[styles.topBar, { minHeight: layout.headerHeight }]}>
        <MotionPressable
          onPress={navigation.goBack}
          style={[
            styles.iconButton,
            { width: layout.minTouchTarget, height: layout.minTouchTarget },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
        >
          <Ionicons
            name="chevron-back"
            size={DesignSystem.iconSizes.md}
            color={theme.colors.text}
          />
        </MotionPressable>
        <Text style={styles.screenTitle}>{t('vault_health_title')}</Text>
        <MotionPressable
          onPress={loadHealth}
          style={[
            styles.iconButton,
            { width: layout.minTouchTarget, height: layout.minTouchTarget },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('refresh')}
        >
          <Ionicons name="refresh" size={DesignSystem.iconSizes.md} color={theme.colors.primary} />
        </MotionPressable>
      </View>

      <View style={styles.summaryPanel}>
        <View style={styles.summaryHeading}>
          <View style={styles.summaryCopy}>
            <Text style={styles.eyebrow} numberOfLines={2}>
              {t('vault_health_local_only')}
            </Text>
            <Text style={styles.summaryTitle}>{t(`vault_health_status_${summary.status}`)}</Text>
          </View>
          <Text style={[styles.score, { color: statusColor }]}>{securePercentage}%</Text>
        </View>
        <View
          accessibilityLabel={t('vault_health_summary', {
            affected: summary.affected,
            total: summary.total,
          })}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: securePercentage }}
          style={styles.gauge}
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.gaugeSegment,
                {
                  backgroundColor:
                    index < Math.round(securePercentage / 10) ? statusColor : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>
        <Text style={styles.summaryBody}>
          {t('vault_health_summary', { affected: summary.affected, total: summary.total })}
        </Text>
        <View style={styles.metrics}>
          {filterOptions.slice(1).map((option) => (
            <View key={option.id} style={styles.metric}>
              <Text style={styles.metricValue}>{option.count}</Text>
              <Text style={styles.metricLabel}>{option.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.filters}>
        {filterOptions.map((option) => {
          const isSelected = option.id === filter;
          return (
            <MotionPressable
              key={option.id}
              onPress={() => setFilter(option.id)}
              style={[styles.filter, isSelected && styles.filterSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={[styles.filterLabel, isSelected && styles.filterLabelSelected]}>
                {option.label} {option.count}
              </Text>
            </MotionPressable>
          );
        })}
      </View>
      <Text style={styles.sectionLabel}>{t('vault_health_findings')}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <SkeletonBlock height={22} width="55%" />
          <SkeletonBlock
            height={96}
            radius={DesignSystem.radii.large}
            style={styles.loadingPanel}
          />
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      ) : hasError ? (
        <View accessibilityRole="alert" style={styles.centerState}>
          <Ionicons name="warning-outline" size={42} color={theme.colors.error} />
          <Text style={styles.stateText}>{t('vault_health_error')}</Text>
          <MotionPressable
            onPress={loadHealth}
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
            accessibilityRole="button"
          >
            <Text style={[styles.retryLabel, { color: theme.colors.onPrimary }]}>{t('retry')}</Text>
          </MotionPressable>
        </View>
      ) : (
        <FlatList<VaultHealthIssue>
          data={visibleIssues}
          renderItem={renderIssue}
          keyExtractor={(issue: VaultHealthIssue) => issue.passwordId}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="shield-checkmark-outline" size={48} color={theme.colors.success} />
              <Text style={styles.emptyTitle}>{t('vault_health_empty_title')}</Text>
              <Text style={styles.stateText}>{t('vault_health_empty_body')}</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: theme.colors.background },
    listContent: {
      paddingBottom: DesignSystem.spacing.huge + DesignSystem.spacing.xxxl,
    },
    headerContent: { gap: DesignSystem.spacing.m },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: DesignSystem.spacing.s,
    },
    iconButton: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: DesignSystem.radii.small,
    },
    screenTitle: {
      flex: 1,
      ...DesignSystem.text('titleLarge', theme.colors.text),
    },
    summaryPanel: {
      padding: DesignSystem.spacing.l,
      gap: DesignSystem.spacing.m,
      borderRadius: DesignSystem.radii.large,
      backgroundColor: theme.colors.backgroundElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.divider,
    },
    summaryHeading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: DesignSystem.spacing.m,
    },
    summaryCopy: { flex: 1, minWidth: 0 },
    eyebrow: {
      ...DesignSystem.text('caption', theme.colors.textSecondary),
    },
    summaryTitle: {
      ...DesignSystem.text('headline', theme.colors.text),
      marginTop: DesignSystem.spacing.xs,
    },
    score: {
      flexShrink: 0,
      ...DesignSystem.text('display'),
      fontVariant: ['tabular-nums'],
    },
    gauge: {
      flexDirection: 'row',
      gap: 3,
    },
    gaugeSegment: {
      flex: 1,
      height: 10,
      borderRadius: DesignSystem.radii.pill,
    },
    summaryBody: { ...DesignSystem.text('bodySmall', theme.colors.textSecondary) },
    metrics: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: theme.colors.divider },
    metric: { flex: 1, paddingTop: DesignSystem.spacing.l, gap: DesignSystem.spacing.xxs },
    metricValue: {
      ...DesignSystem.text('title', theme.colors.text),
      fontVariant: ['tabular-nums'],
    },
    metricLabel: { ...DesignSystem.text('caption', theme.colors.textSecondary) },
    filters: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: DesignSystem.spacing.s,
    },
    filter: {
      minHeight: DesignSystem.layout.touchTarget.minimum,
      paddingHorizontal: DesignSystem.spacing.m,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: DesignSystem.radii.pill,
      borderWidth: 1,
      borderColor: theme.colors.divider,
      backgroundColor: theme.colors.backgroundElevated,
    },
    filterSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryContainer,
    },
    filterLabel: { ...DesignSystem.text('label', theme.colors.textSecondary) },
    filterLabelSelected: { color: theme.colors.primary },
    sectionLabel: {
      ...DesignSystem.text('labelSmall', theme.colors.textSecondary),
      paddingTop: DesignSystem.spacing.s,
    },
    issueRow: {
      minHeight: 72,
      paddingHorizontal: DesignSystem.spacing.m,
      flexDirection: 'row',
      alignItems: 'center',
      gap: DesignSystem.spacing.m,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.divider,
    },
    issueIcon: {
      width: 40,
      height: 40,
      borderRadius: DesignSystem.radii.medium,
      alignItems: 'center',
      justifyContent: 'center',
    },
    issueCopy: { flex: 1, gap: DesignSystem.spacing.xs },
    issueTitle: {
      ...DesignSystem.text('body', theme.colors.text),
      fontFamily: DesignSystem.fonts.mainSemiBold,
    },
    issueSubtitle: { ...DesignSystem.text('caption', theme.colors.textSecondary) },
    loadingState: {
      flex: 1,
      padding: DesignSystem.spacing.l,
      gap: DesignSystem.spacing.m,
    },
    loadingPanel: { marginTop: DesignSystem.spacing.s },
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: DesignSystem.spacing.xl,
      gap: DesignSystem.spacing.m,
    },
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: DesignSystem.spacing.xl,
      paddingVertical: DesignSystem.spacing.xxl,
      gap: DesignSystem.spacing.s,
    },
    emptyTitle: { ...DesignSystem.text('title', theme.colors.text), textAlign: 'center' },
    stateText: {
      ...DesignSystem.text('body', theme.colors.textSecondary),
      textAlign: 'center',
    },
    retryButton: {
      minHeight: DesignSystem.layout.touchTarget.minimum,
      paddingHorizontal: DesignSystem.spacing.l,
      borderRadius: DesignSystem.radii.medium,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryLabel: { ...DesignSystem.text('button') },
  });
}

export default VaultHealthScreen;
