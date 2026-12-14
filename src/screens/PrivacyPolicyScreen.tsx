import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAlert } from '../contexts/AlertContext';
import { DesignSystem } from '../constants/designSystem';
import { Theme } from '../constants/theme';
import { PRIVACY_EMAIL, PRIVACY_POLICY_URL, WEBSITE_HOST, WEBSITE_URL } from '../constants/contact';
import { copyPlainTextWithFeedback } from '../utils/clipboardUtils';
import { useResponsiveLayout } from '../utils/responsive';
import { useWebScrollFix } from '../utils/webScrollFix';
import Logger from '../utils/logger';

interface PrivacyPolicyScreenProps {
  navigation: any;
}

// The numbering shown in front of every heading is derived from the order below instead
// of being written into the translated titles, so inserting or moving a section no longer
// means renumbering both locales by hand. The keys stay spelled out at each t() call site
// on purpose: that is what lets the i18n test prove every referenced key exists.
const SECTION_TITLE_KEYS = [
  'privacy_section1_title',
  'privacy_section2_title',
  'privacy_section3_title',
  'privacy_section4_title',
  'privacy_section5_title',
  'privacy_section6_title',
  'privacy_section7_title',
  'privacy_section8_title',
  'privacy_section9_title',
  'privacy_section10_title',
  'privacy_section11_title',
  'privacy_section12_title',
  'privacy_section13_title',
  'privacy_section14_title',
  'privacy_section15_title',
  'privacy_section16_title',
  'privacy_section17_title',
  'privacy_section18_title',
  'privacy_section19_title',
] as const;

// Subsections numbered after their parent section (3.1, 13.5, ...). Section 3.3 is styled
// as a full section but belongs to the third one, hence its place in this list.
const SUBSECTION_TITLE_KEYS = {
  privacy_section3_title: [
    'privacy_section3_1_title',
    'privacy_section3_2_title',
    'privacy_section3_3_title',
  ],
  privacy_section13_title: [
    'privacy_section13_1_title',
    'privacy_section13_2_title',
    'privacy_section13_3_title',
    'privacy_section13_4_title',
    'privacy_section13_5_title',
    'privacy_section13_6_title',
  ],
} as const;

type SectionTitleKey = (typeof SECTION_TITLE_KEYS)[number];
type ParentSectionKey = keyof typeof SUBSECTION_TITLE_KEYS;
type SubsectionTitleKey = (typeof SUBSECTION_TITLE_KEYS)[ParentSectionKey][number];
type HeadingKey = SectionTitleKey | SubsectionTitleKey;

const HEADING_NUMBERS = {
  ...Object.fromEntries(SECTION_TITLE_KEYS.map((key, index) => [key, `${index + 1}.`])),
  ...Object.fromEntries(
    (Object.keys(SUBSECTION_TITLE_KEYS) as ParentSectionKey[]).flatMap((parent) =>
      SUBSECTION_TITLE_KEYS[parent].map((key, index) => [
        key,
        `${SECTION_TITLE_KEYS.indexOf(parent) + 1}.${index + 1}`,
      ]),
    ),
  ),
} as Record<HeadingKey, string>;

/** Prefixes a heading with its number: "9. Data Deletion", "13.5 Camera …". */
const numberedTitle = (key: HeadingKey, title: string): string =>
  `${HEADING_NUMBERS[key]} ${title}`;

const PrivacyPolicyScreen: React.FC<PrivacyPolicyScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { notify } = useAlert();
  const layout = useResponsiveLayout();
  const styles = React.useMemo(() => createStyles(theme), [theme]);

  // Apply web scroll fixes
  useWebScrollFix();

  const handleEmailPress = async () => {
    await copyPlainTextWithFeedback(PRIVACY_EMAIL, notify, {
      successMessage: t('support_email_copied'),
      errorMessage: t('copy_error_message'),
    });
  };

  const handleWebsitePress = async () => {
    try {
      await Linking.openURL(WEBSITE_URL);
    } catch (error) {
      Logger.warn('PrivacyPolicyScreen: unable to open the website', error);
      notify(t('external_link_error'), 'error');
    }
  };

  const handlePolicyOnlinePress = async () => {
    try {
      await Linking.openURL(PRIVACY_POLICY_URL);
    } catch (error) {
      Logger.warn('PrivacyPolicyScreen: unable to open the online policy', error);
      notify(t('external_link_error'), 'error');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.backButton,
            { minWidth: layout.minTouchTarget, minHeight: layout.minTouchTarget },
          ]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
        >
          <Ionicons
            name="chevron-back"
            size={DesignSystem.iconSizes.md}
            color={theme.colors.primary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('privacy_policy')}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={Platform.OS === 'ios'}
        overScrollMode={Platform.OS === 'android' ? 'always' : undefined}
        // Web fix: force scroll behavior
        {...(Platform.OS === 'web'
          ? {
              scrollEventThrottle: 16,
              contentInsetAdjustmentBehavior: 'automatic',
              className: 'rn-scrollable',
            }
          : {})}
      >
        <View
          style={styles.content}
          {...(Platform.OS === 'web'
            ? {
                className: 'scroll-content',
              }
            : {})}
        >
          {/* Intestazione */}
          <View style={styles.section}>
            <Text style={styles.title}>{t('privacy_title')}</Text>
            <Text style={styles.subtitle}>{t('privacy_last_updated')}</Text>
          </View>

          {/* Titolare del Trattamento */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section1_title', t('privacy_section1_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section1_text')}</Text>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>Mikesoft</Text>
              <Text style={styles.companyDetail}>{t('privacy_controller_by')}</Text>
              <Text style={styles.companyDetail}>{t('privacy_vat')}</Text>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={PRIVACY_EMAIL}
                onPress={handleEmailPress}
              >
                <Text style={styles.companyLink}>
                  {t('email_label')}
                  {PRIVACY_EMAIL}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Natura dell'Applicazione */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section2_title', t('privacy_section2_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section2_text')}</Text>
          </View>

          {/* Dati Trattati */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section3_title', t('privacy_section3_title'))}
            </Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section3_1_title', t('privacy_section3_1_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section3_1_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet4')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet5')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet6')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet7')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_1_bullet8')}</Text>
            </View>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section3_2_title', t('privacy_section3_2_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section3_2_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section3_2_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_2_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_2_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section3_2_bullet4')}</Text>
            </View>
          </View>

          {/* NEW SECTION: Data Safety & Email Collection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section3_3_title', t('privacy_section3_3_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_policy_data_collection')}</Text>
            <Text style={styles.paragraph}>{t('privacy_policy_data_security')}</Text>
          </View>

          {/* Base Giuridica */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section4_title', t('privacy_section4_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section4_text')}</Text>
          </View>

          {/* Purpose */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section5_title', t('privacy_section5_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section5_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section5_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section5_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section5_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section5_bullet4')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section5_bullet5')}</Text>
            </View>
          </View>

          {/* Condivisione Dati */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section6_title', t('privacy_section6_title'))}
            </Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>{t('privacy_section6_caps')}</Text>
              {t('privacy_section6_text')}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section6_text2')}</Text>
          </View>

          {/* Conservazione */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section7_title', t('privacy_section7_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section7_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section7_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section7_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section7_bullet3')}</Text>
            </View>
            <Text style={styles.paragraph}>{t('privacy_section7_text2')}</Text>
          </View>

          {/* Diritti dell'Interessato */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section8_title', t('privacy_section8_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section8_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_access')}</Text>:{' '}
                {t('privacy_rights_access_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_rectification')}</Text>:{' '}
                {t('privacy_rights_rectification_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_erasure')}</Text>:{' '}
                {t('privacy_rights_erasure_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_portability')}</Text>:{' '}
                {t('privacy_rights_portability_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_restriction')}</Text>:{' '}
                {t('privacy_rights_restriction_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_rights_objection')}</Text>:{' '}
                {t('privacy_rights_objection_desc')}
              </Text>
            </View>
            <Text style={styles.paragraph}>
              {t('privacy_contact_text')}
              <TouchableOpacity onPress={handleEmailPress} style={styles.inlineLink}>
                <Text style={styles.linkText}>{PRIVACY_EMAIL}</Text>
              </TouchableOpacity>
            </Text>
          </View>

          {/* Cancellazione dei dati */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section9_title', t('privacy_section9_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section9_text')}</Text>

            <Text style={styles.subSectionTitle}>{t('privacy_section9_method1_title')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section9_method1_text')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section9_method1_warning')}</Text>

            <Text style={styles.subSectionTitle}>{t('privacy_section9_method2_title')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section9_method2_text')}</Text>

            <Text style={styles.subSectionTitle}>{t('privacy_section9_method3_title')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section9_method3_text')}</Text>

            <Text style={styles.paragraph}>
              <Text style={styles.bold}>{t('privacy_section9_backup_warning')}</Text>
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section9_post_deletion')}</Text>
          </View>

          {/* Sicurezza */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section10_title', t('privacy_section10_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section10_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet4')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet5')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet6')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet7')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet8')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section10_bullet9')}</Text>
            </View>
          </View>

          {/* Minori */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section11_title', t('privacy_section11_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section11_text')}</Text>
          </View>

          {/* Servizi di Terze Parti */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section12_title', t('privacy_section12_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section12_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet4')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet5')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section12_bullet6')}</Text>
            </View>
            <Text style={styles.paragraph}>{t('privacy_section12_text2')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section12_expo_updates')}</Text>
          </View>

          {/* Permessi dell'App */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section13_title', t('privacy_section13_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_1_title', t('privacy_section13_1_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_1_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_2_title', t('privacy_section13_2_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_2_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_3_title', t('privacy_section13_3_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_3_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_4_title', t('privacy_section13_4_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_4_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_5_title', t('privacy_section13_5_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_5_text')}</Text>

            <Text style={styles.subSectionTitle}>
              {numberedTitle('privacy_section13_6_title', t('privacy_section13_6_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section13_6_text')}</Text>

            <Text style={styles.paragraph}>
              <Text style={styles.bold}>{t('privacy_network_permission')}</Text>
              {t('privacy_network_permission_text')}
            </Text>
          </View>

          {/* User Responsibilities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section14_title', t('privacy_section14_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section14_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>{t('privacy_section14_bullet1')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section14_bullet2')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section14_bullet3')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section14_bullet4')}</Text>
              <Text style={styles.bulletPoint}>{t('privacy_section14_bullet5')}</Text>
            </View>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>{t('privacy_important')}</Text>
              {t('privacy_section14_important_text')}
            </Text>
          </View>

          {/* Cookie e Tecnologie di Tracciamento */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section15_title', t('privacy_section15_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section15_text')}</Text>
          </View>

          {/* GDPR Compliance */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section16_title', t('privacy_section16_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section16_text')}</Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_gdpr_design')}</Text>:{' '}
                {t('privacy_gdpr_design_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_gdpr_default')}</Text>:{' '}
                {t('privacy_gdpr_default_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_gdpr_minimization')}</Text>:{' '}
                {t('privacy_gdpr_minimization_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_gdpr_control')}</Text>:{' '}
                {t('privacy_gdpr_control_desc')}
              </Text>
              <Text style={styles.bulletPoint}>
                • <Text style={styles.bold}>{t('privacy_gdpr_profiling')}</Text>:{' '}
                {t('privacy_gdpr_profiling_desc')}
              </Text>
            </View>
          </View>

          {/* Reclami */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section17_title', t('privacy_section17_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section17_text')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section17_text2')}</Text>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>{t('privacy_authority_name')}</Text>
              <Text style={styles.companyDetail}>{t('privacy_authority_address')}</Text>
              <Text style={styles.companyDetail}>{t('tel_label')}+39 06.696771</Text>
              <Text style={styles.companyDetail}>{t('website_label')}www.garanteprivacy.it</Text>
            </View>
          </View>

          {/* Modifiche */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section18_title', t('privacy_section18_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section18_text')}</Text>
            <Text style={styles.paragraph}>{t('privacy_section18_text2')}</Text>
          </View>

          {/* Contatti */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {numberedTitle('privacy_section19_title', t('privacy_section19_title'))}
            </Text>
            <Text style={styles.paragraph}>{t('privacy_section19_text')}</Text>
            <View style={styles.contactInfo}>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={PRIVACY_EMAIL}
                onPress={handleEmailPress}
              >
                <Text style={styles.contactLink}>{PRIVACY_EMAIL}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={WEBSITE_HOST}
                onPress={handleWebsitePress}
              >
                <Text style={styles.contactLink}>{WEBSITE_HOST}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={t('privacy_online_link')}
                onPress={handlePolicyOnlinePress}
              >
                <Text style={styles.contactLink}>{t('privacy_online_link')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Versione */}
          <View style={styles.section}>
            <Text style={styles.versionText}>{t('privacy_version_text')}</Text>
          </View>

          {/* Spazio extra per garantire scroll completo */}
          <View style={{ height: Platform.OS === 'web' ? 50 : 20 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

function createStyles(theme: Theme) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
      // Web fix: force maximum height
      ...(Platform.OS === 'web'
        ? ({
            height: '100vh',
            maxHeight: '100vh',
            overflow: 'hidden',
          } as any)
        : {}),
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: DesignSystem.spacing.s,
      backgroundColor: theme.colors.backgroundElevated,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.divider,
    },
    backButton: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      flex: 1,
      ...DesignSystem.text('titleLarge', theme.colors.text),
    },
    scrollView: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: DesignSystem.spacing.xl,
    },
    content: {
      paddingVertical: DesignSystem.spacing.l,
      gap: DesignSystem.spacing.xl,
    },
    section: {
      gap: DesignSystem.spacing.m,
    },
    title: {
      ...DesignSystem.text('headline', theme.colors.text),
      marginBottom: DesignSystem.spacing.xs,
    },
    subtitle: {
      ...DesignSystem.text('label', theme.colors.textSecondary),
    },
    sectionTitle: {
      ...DesignSystem.text('subtitle', theme.colors.text),
      marginTop: DesignSystem.spacing.l,
      paddingTop: DesignSystem.spacing.l,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.divider,
    },
    subSectionTitle: {
      ...DesignSystem.text('label', theme.colors.text),
      fontFamily: DesignSystem.fonts.mainSemiBold,
      marginTop: DesignSystem.spacing.s,
    },
    paragraph: {
      ...DesignSystem.text('body', theme.colors.text),
    },
    bold: {
      fontFamily: DesignSystem.fonts.mainBold,
    },
    bulletList: {
      gap: DesignSystem.spacing.s,
      paddingLeft: DesignSystem.spacing.s,
    },
    bulletPoint: {
      ...DesignSystem.text('body', theme.colors.text),
    },
    companyInfo: {
      marginTop: DesignSystem.spacing.s,
      padding: DesignSystem.spacing.m,
      backgroundColor: theme.colors.backgroundElevated,
      borderRadius: DesignSystem.radii.medium,
      borderWidth: 1,
      borderColor: theme.colors.divider,
      gap: DesignSystem.spacing.xs,
    },
    companyName: {
      ...DesignSystem.text('subtitle', theme.colors.primary),
      marginBottom: DesignSystem.spacing.xs,
    },
    companyDetail: {
      ...DesignSystem.text('label', theme.colors.textSecondary),
    },
    companyLink: {
      ...DesignSystem.text('label', theme.colors.primary),
      textDecorationLine: 'underline',
    },
    contactInfo: {
      marginTop: DesignSystem.spacing.s,
      gap: DesignSystem.spacing.m,
    },
    contactLink: {
      ...DesignSystem.text('body', theme.colors.primary),
      padding: DesignSystem.spacing.s,
      backgroundColor: theme.colors.backgroundElevated,
      borderRadius: DesignSystem.radii.medium,
      overflow: 'hidden',
      textAlign: 'center',
    },
    inlineLink: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    linkText: {
      ...DesignSystem.text('body', theme.colors.primary),
      textDecorationLine: 'underline',
      marginLeft: DesignSystem.spacing.xs,
    },
    versionText: {
      ...DesignSystem.text('caption', theme.colors.textTertiary),
      textAlign: 'center',
      marginTop: DesignSystem.spacing.xl,
    },
  });
}

export default PrivacyPolicyScreen;
