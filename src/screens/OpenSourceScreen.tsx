import React from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { DesignSystem } from '../constants/designSystem';
import { Theme } from '../constants/theme';
import { useAlert } from '../contexts/AlertContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useResponsiveLayout } from '../utils/responsive';
import { useWebScrollFix } from '../utils/webScrollFix';
import Logger from '../utils/logger';
import { RootStackParamList } from '../navigation';

interface OpenSourceScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OpenSource'>;
}

// Metro bundles the canonical Apache 2.0 copy as an offline text asset.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const LICENSE_ASSET = Asset.fromModule(require('../../assets/apache-2.0.txt'));
const SOURCE_REPOSITORY_URL = 'https://github.com/TheStreamCode/keysoft';
const TRADEMARKS_POLICY_URL = `${SOURCE_REPOSITORY_URL}/blob/main/TRADEMARKS.md`;

const OpenSourceScreen: React.FC<OpenSourceScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { notify } = useAlert();
  const layout = useResponsiveLayout();
  const styles = React.useMemo(() => createStyles(theme), [theme]);
  const [licenseText, setLicenseText] = React.useState<string | null>(null);
  const [hasLicenseLoadError, setHasLicenseLoadError] = React.useState(false);
  useWebScrollFix();

  React.useEffect(() => {
    let isMounted = true;

    async function loadLicense() {
      try {
        await LICENSE_ASSET.downloadAsync();
        if (!LICENSE_ASSET.localUri) {
          throw new Error('Bundled license asset has no local URI');
        }

        const text = await new File(LICENSE_ASSET.localUri).text();
        if (isMounted) {
          setLicenseText(text);
        }
      } catch {
        if (isMounted) {
          setHasLicenseLoadError(true);
        }
      }
    }

    loadLicense();

    return () => {
      isMounted = false;
    };
  }, []);

  async function openExternalUrl(url: string) {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Logger.warn('OpenSourceScreen: unable to open external link', error);
      notify(t('external_link_error'), 'error');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.backButton,
            { minWidth: layout.minTouchTarget, minHeight: layout.minTouchTarget },
          ]}
          onPress={navigation.goBack}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
        >
          <Ionicons
            name="chevron-back"
            size={DesignSystem.iconSizes.md}
            color={theme.colors.primary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('open_source')}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator
        bounces={Platform.OS === 'ios'}
        overScrollMode={Platform.OS === 'android' ? 'always' : undefined}
      >
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.title}>{t('open_source_title')}</Text>
            <Text style={styles.paragraph}>{t('open_source_license_notice')}</Text>
            <Text style={styles.paragraph}>{t('open_source_no_warranty')}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('open_source_source_title')}</Text>
            <Text style={styles.paragraph}>{t('open_source_source_description')}</Text>
            <TouchableOpacity
              onPress={() => openExternalUrl(SOURCE_REPOSITORY_URL)}
              accessibilityRole="link"
              accessibilityLabel={t('open_source_source_link')}
            >
              <Text style={styles.link}>{SOURCE_REPOSITORY_URL}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('open_source_trademarks_title')}</Text>
            <Text style={styles.paragraph}>{t('open_source_trademarks_description')}</Text>
            <TouchableOpacity
              onPress={() => openExternalUrl(TRADEMARKS_POLICY_URL)}
              accessibilityRole="link"
              accessibilityLabel={t('open_source_trademarks_link')}
            >
              <Text style={styles.link}>{t('open_source_trademarks_link')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('open_source_license_title')}</Text>
            {licenseText ? (
              <View
                style={[
                  styles.licensePanel,
                  {
                    backgroundColor: theme.colors.backgroundElevated,
                    borderColor: theme.colors.divider,
                  },
                ]}
              >
                <Text selectable style={styles.licenseText}>
                  {licenseText}
                </Text>
              </View>
            ) : (
              <Text style={styles.paragraph}>
                {hasLicenseLoadError
                  ? t('open_source_license_load_error')
                  : t('open_source_license_loading')}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: theme.colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: DesignSystem.spacing.s,
      backgroundColor: theme.colors.backgroundElevated,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.divider,
    },
    backButton: { alignItems: 'center', justifyContent: 'center' },
    headerTitle: {
      flex: 1,
      ...DesignSystem.text('titleLarge', theme.colors.text),
    },
    scrollView: { flex: 1, backgroundColor: theme.colors.background },
    scrollContent: { paddingBottom: DesignSystem.spacing.xl },
    content: { paddingVertical: DesignSystem.spacing.l, gap: DesignSystem.spacing.xl },
    section: { gap: DesignSystem.spacing.m },
    title: { ...DesignSystem.text('headline', theme.colors.text) },
    sectionTitle: {
      ...DesignSystem.text('subtitle', theme.colors.text),
      marginTop: DesignSystem.spacing.l,
      paddingTop: DesignSystem.spacing.l,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.divider,
    },
    paragraph: { ...DesignSystem.text('body', theme.colors.text) },
    link: {
      ...DesignSystem.text('body', theme.colors.primary),
      textDecorationLine: 'underline',
    },
    licensePanel: {
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: DesignSystem.radii.medium,
      padding: DesignSystem.spacing.m,
    },
    licenseText: {
      ...DesignSystem.text('caption', theme.colors.text),
      fontFamily: DesignSystem.fonts.secure,
    },
  });
}

export default OpenSourceScreen;
