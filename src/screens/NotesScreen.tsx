import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Platform, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MotionPressable } from '../components/ui/motion';
import { SkeletonList } from '../components/ui/skeleton';
import { DesignSystem } from '../constants/designSystem';
import { useAlert } from '../contexts/AlertContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Note, NOTE_COLORS, NoteColorName } from '../models/Note';
import { RootStackParamList } from '../navigation';
import { Storage } from '../services';
import Logger from '../utils/logger';
import { useResponsiveLayout } from '../utils/responsive';

type NotesScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Notes'>;

const NotesScreen: React.FC = () => {
  const navigation = useNavigation<NotesScreenNavigationProp>();
  const { theme, isDarkMode } = useTheme();
  const { t, effectiveLanguage } = useLanguage();
  const { alert } = useAlert();
  const layout = useResponsiveLayout();
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const deferredQuery = useDeferredValue(searchQuery);

  const loadNotes = useCallback(async () => {
    try {
      setIsLoading(true);
      setNotes(await Storage.getNotes());
    } catch (error) {
      Logger.error('Unable to load notes', error);
      alert(t('error'), t('notes_load_error'));
    } finally {
      setIsLoading(false);
    }
  }, [alert, t]);

  useFocusEffect(
    useCallback(() => {
      void loadNotes();
    }, [loadNotes]),
  );

  const filteredNotes = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();
    if (!query) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query),
    );
  }, [deferredQuery, notes]);

  const sections = useMemo(() => {
    const pinned = filteredNotes.filter((note) => note.isPinned);
    const recent = filteredNotes.filter((note) => !note.isPinned);
    return [
      ...(pinned.length ? [{ title: t('pinned'), data: pinned }] : []),
      ...(recent.length ? [{ title: t('recent'), data: recent }] : []),
    ];
  }, [filteredNotes, t]);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(effectiveLanguage === 'it' ? 'it-IT' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    [effectiveLanguage],
  );

  const renderNote = useCallback(
    ({ item }: { item: Note }) => {
      const colorName = (item.color as NoteColorName) || 'default';
      const resolvedColor = isDarkMode ? NOTE_COLORS.dark[colorName] : NOTE_COLORS.light[colorName];
      const barColor = colorName === 'default' ? theme.colors.primary : resolvedColor;
      const colorLabel = t(`note_color_${colorName}`);
      const tintedBackground =
        colorName === 'default' ? theme.colors.backgroundElevated : `${resolvedColor}14`;

      return (
        <MotionPressable
          accessibilityLabel={`${item.title}, ${colorLabel}${item.isPinned ? `, ${t('pinned')}` : ''}`}
          accessibilityRole="button"
          onPress={() => navigation.navigate('NoteDetail', { noteId: item.id, mode: 'view' })}
          style={[
            styles.noteCard,
            {
              backgroundColor: tintedBackground,
              borderColor: theme.colors.divider,
            },
          ]}
        >
          <View style={[styles.noteColorBar, { backgroundColor: barColor }]} />
          <View style={styles.noteCopy}>
            <View style={styles.noteTitleRow}>
              <Text numberOfLines={1} style={[styles.noteTitle, { color: theme.colors.text }]}>
                {item.title}
              </Text>
              {item.isPinned ? (
                <Ionicons name="pin-outline" size={13} color={theme.colors.primary} />
              ) : null}
            </View>
            <Text
              numberOfLines={2}
              style={[styles.notePreview, { color: theme.colors.textSecondary }]}
            >
              {item.content}
            </Text>
            <View style={styles.noteMeta}>
              <Text style={[styles.noteDate, { color: theme.colors.textTertiary }]}>
                {dateFormatter.format(item.updatedAt)}
              </Text>
              <Text style={[styles.noteColorName, { color: theme.colors.textTertiary }]}>
                {colorLabel}
              </Text>
            </View>
          </View>
        </MotionPressable>
      );
    },
    [dateFormatter, isDarkMode, navigation, t, theme],
  );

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
          <Text style={[styles.title, { color: theme.colors.text }]}>{t('tab_notes')}</Text>
          <MotionPressable
            accessibilityLabel={t('new_note')}
            accessibilityRole="button"
            onPress={() => navigation.navigate('NoteDetail', { mode: 'create' })}
            style={[
              styles.addButton,
              {
                backgroundColor: theme.colors.primary,
                width: layout.minTouchTarget,
                height: layout.minTouchTarget,
              },
            ]}
          >
            <Ionicons name="add" size={DesignSystem.iconSizes.md} color={theme.colors.onPrimary} />
          </MotionPressable>
        </View>

        <View
          style={[
            styles.search,
            {
              backgroundColor: theme.colors.inputBackground,
              borderColor: theme.colors.inputBorder,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={DesignSystem.iconSizes.sm}
            color={theme.colors.textTertiary}
          />
          <TextInput
            accessibilityLabel={t('search_notes')}
            onChangeText={setSearchQuery}
            placeholder={t('search_notes')}
            placeholderTextColor={theme.colors.textTertiary}
            style={[styles.searchInput, { color: theme.colors.text }]}
            value={searchQuery}
          />
          {searchQuery ? (
            <MotionPressable
              accessibilityLabel={t('clear_search')}
              accessibilityRole="button"
              onPress={() => setSearchQuery('')}
              style={[
                styles.clearButton,
                { width: layout.minTouchTarget, height: layout.minTouchTarget },
              ]}
            >
              <Ionicons
                name="close-circle"
                size={DesignSystem.iconSizes.sm}
                color={theme.colors.textTertiary}
              />
            </MotionPressable>
          ) : null}
        </View>

        {isLoading ? (
          <View style={styles.loadingState}>
            <SkeletonList count={4} />
          </View>
        ) : (
          <SectionList
            contentContainerStyle={sections.length ? styles.listContent : styles.emptyListContent}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View
                  style={[styles.emptyIcon, { backgroundColor: theme.colors.primaryContainer }]}
                >
                  <Ionicons
                    name={searchQuery ? 'search-outline' : 'document-text-outline'}
                    size={DesignSystem.iconSizes.lg}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                  {searchQuery ? t('no_notes_found') : t('no_notes_yet')}
                </Text>
                {!searchQuery ? (
                  <MotionPressable
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('NoteDetail', { mode: 'create' })}
                    style={[styles.emptyButton, { backgroundColor: theme.colors.primary }]}
                  >
                    <Ionicons
                      name="add"
                      size={DesignSystem.iconSizes.sm}
                      color={theme.colors.onPrimary}
                    />
                    <Text style={[styles.emptyButtonText, { color: theme.colors.onPrimary }]}>
                      {t('create_first_note')}
                    </Text>
                  </MotionPressable>
                ) : null}
              </View>
            }
            removeClippedSubviews={Platform.OS === 'android'}
            renderItem={renderNote}
            renderSectionHeader={({ section }) => (
              <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                {section.title}
              </Text>
            )}
            sections={sections}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={false}
          />
        )}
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
    justifyContent: 'space-between',
  },
  title: {
    ...DesignSystem.text('titleLarge'),
  },
  addButton: {
    borderRadius: DesignSystem.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    minHeight: DesignSystem.layout.touchTarget.comfortable,
    borderWidth: 1,
    borderRadius: DesignSystem.radii.medium,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: DesignSystem.spacing.m,
    marginBottom: DesignSystem.spacing.s,
  },
  searchInput: {
    ...DesignSystem.text('body'),
    flex: 1,
    minHeight: DesignSystem.layout.touchTarget.comfortable,
    paddingHorizontal: DesignSystem.spacing.s,
    paddingVertical: DesignSystem.spacing.s,
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: { paddingBottom: DesignSystem.spacing.xl },
  emptyListContent: { flexGrow: 1 },
  sectionLabel: {
    ...DesignSystem.text('labelSmall'),
    marginTop: DesignSystem.spacing.l,
    marginBottom: DesignSystem.spacing.s,
  },
  noteCard: {
    minHeight: 82,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: DesignSystem.radii.medium,
    flexDirection: 'row',
    paddingRight: DesignSystem.spacing.m,
    marginBottom: DesignSystem.spacing.s,
    overflow: 'hidden',
  },
  noteColorBar: {
    width: 4,
    alignSelf: 'stretch',
    marginRight: DesignSystem.spacing.m,
  },
  noteCopy: { flex: 1, minWidth: 0, paddingVertical: DesignSystem.spacing.m },
  noteTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.xs,
  },
  noteTitle: {
    ...DesignSystem.text('label'),
    fontFamily: DesignSystem.fonts.mainSemiBold,
    maxWidth: '88%',
  },
  notePreview: {
    ...DesignSystem.text('bodySmall'),
    marginTop: DesignSystem.spacing.xs,
  },
  noteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.s,
    marginTop: DesignSystem.spacing.xs,
  },
  noteDate: {
    ...DesignSystem.text('caption'),
  },
  noteColorName: {
    ...DesignSystem.text('caption'),
  },
  loadingState: { flex: 1, paddingTop: DesignSystem.spacing.s },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: DesignSystem.spacing.huge,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: DesignSystem.radii.large,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: DesignSystem.spacing.l,
  },
  emptyTitle: {
    ...DesignSystem.text('subtitle'),
    textAlign: 'center',
  },
  emptyButton: {
    minHeight: DesignSystem.layout.touchTarget.comfortable,
    borderRadius: DesignSystem.radii.medium,
    paddingHorizontal: DesignSystem.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: DesignSystem.spacing.s,
    marginTop: DesignSystem.spacing.xl,
  },
  emptyButtonText: {
    ...DesignSystem.text('button'),
  },
});

export default NotesScreen;
