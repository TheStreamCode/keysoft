import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MotionPressable } from '../components/ui/motion';
import { BottomSheet, BottomSheetOption } from '../components/ui/bottom-sheet';
import { DesignSystem } from '../constants/designSystem';
import { useAlert } from '../contexts/AlertContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Note, NOTE_COLORS, NoteColorName } from '../models/Note';
import { RootStackParamList } from '../navigation';
import { Storage } from '../services';
import Logger from '../utils/logger';
import { useResponsiveLayout } from '../utils/responsive';

type NoteDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'NoteDetail'>;
type NoteDetailScreenRouteProp = RouteProp<RootStackParamList, 'NoteDetail'>;

const NoteDetailScreen: React.FC = () => {
  const navigation = useNavigation<NoteDetailScreenNavigationProp>();
  const route = useRoute<NoteDetailScreenRouteProp>();
  const { theme, isDarkMode } = useTheme();
  const { t, effectiveLanguage } = useLanguage();
  const { alert } = useAlert();
  const layout = useResponsiveLayout();
  const { noteId, mode: initialMode } = route.params || {};

  const [mode, setMode] = useState<'create' | 'edit' | 'view'>(
    initialMode || (noteId ? 'view' : 'create'),
  );
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColorName, setSelectedColorName] = useState<NoteColorName>('default');
  const [isPinned, setIsPinned] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [createdAt, setCreatedAt] = useState(0);
  const [updatedAt, setUpdatedAt] = useState(0);

  useEffect(() => {
    async function loadNote() {
      try {
        const note = await Storage.getNoteById(noteId!);
        if (!note) {
          alert(t('error'), t('note_load_error'));
          navigation.goBack();
          return;
        }
        setTitle(note.title);
        setContent(note.content);
        setSelectedColorName((note.color as NoteColorName) || 'default');
        setIsPinned(Boolean(note.isPinned));
        setCreatedAt(note.createdAt);
        setUpdatedAt(note.updatedAt);
      } catch (error) {
        Logger.error('Unable to load note', error);
        alert(t('error'), t('note_load_error'));
        navigation.goBack();
      }
    }

    if (noteId && mode !== 'create') {
      void loadNote();
    }
  }, [alert, mode, navigation, noteId, t]);

  async function handleSave() {
    if (!title.trim()) {
      alert(t('error'), t('note_title_required'));
      return;
    }

    try {
      const now = Date.now();
      const note: Note = {
        id: noteId || `note_${now}`,
        title: title.trim(),
        content: content.trim(),
        createdAt: noteId ? createdAt : now,
        updatedAt: now,
        color: selectedColorName,
        isPinned,
      };

      await Storage.saveNote(note);
      alert(t('success'), mode === 'create' ? t('note_created') : t('note_updated'));
      navigation.goBack();
    } catch (error) {
      Logger.error('Unable to save note', error);
      alert(t('error'), t('note_save_error'));
    }
  }

  function handleDelete() {
    alert(t('confirm_delete'), t('confirm_delete_note'), [
      { text: t('cancel'), style: 'cancel', onPress: () => {} },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await Storage.deleteNote(noteId!);
            alert(t('success'), t('note_deleted'));
            navigation.goBack();
          } catch (error) {
            Logger.error('Unable to delete note', error);
            alert(t('error'), t('note_delete_error'));
          }
        },
      },
    ]);
  }

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(effectiveLanguage === 'it' ? 'it-IT' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    [effectiveLanguage],
  );
  const colors = isDarkMode ? NOTE_COLORS.dark : NOTE_COLORS.light;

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
          <MotionPressable
            accessibilityLabel={t('back')}
            accessibilityRole="button"
            onPress={() => (mode === 'edit' && noteId ? setMode('view') : navigation.goBack())}
            style={styles.headerButton}
          >
            <Ionicons
              name={mode === 'edit' ? 'close' : 'chevron-back'}
              size={DesignSystem.iconSizes.md}
              color={theme.colors.textSecondary}
            />
          </MotionPressable>

          {mode === 'view' ? (
            <View style={styles.headerActions}>
              <MotionPressable
                accessibilityLabel={t('edit_note')}
                accessibilityRole="button"
                onPress={() => setMode('edit')}
                style={styles.headerButton}
                testID="note-edit-button"
              >
                <Ionicons
                  name="create-outline"
                  size={DesignSystem.iconSizes.sm}
                  color={theme.colors.primary}
                />
              </MotionPressable>
              <MotionPressable
                accessibilityLabel={t('delete')}
                accessibilityRole="button"
                onPress={handleDelete}
                style={styles.headerButton}
                testID="note-delete-button"
              >
                <Ionicons
                  name="trash-outline"
                  size={DesignSystem.iconSizes.sm}
                  color={theme.colors.error}
                />
              </MotionPressable>
            </View>
          ) : (
            <>
              <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
                {t(mode === 'create' ? 'new_note' : 'edit_note')}
              </Text>
              <MotionPressable
                accessibilityLabel={t('save')}
                accessibilityRole="button"
                onPress={() => void handleSave()}
                style={styles.headerButton}
                testID="note-save-button"
              >
                <Text style={[styles.headerSave, { color: theme.colors.primary }]}>
                  {t('save')}
                </Text>
              </MotionPressable>
            </>
          )}
        </View>

        <KeyboardAwareScrollView
          contentContainerStyle={styles.scrollContent}
          enableAutomaticScroll
          enableOnAndroid
          extraScrollHeight={60}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {mode === 'view' ? (
            <View>
              <View style={styles.metaRow}>
                <View
                  style={[
                    styles.colorChip,
                    {
                      backgroundColor: theme.colors.backgroundElevated,
                      borderColor: theme.colors.divider,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: colors[selectedColorName] || theme.colors.primary },
                    ]}
                  />
                  <Text style={[styles.colorChipText, { color: theme.colors.textSecondary }]}>
                    {t(`note_color_${selectedColorName}`)}
                  </Text>
                </View>
                {isPinned ? (
                  <View
                    style={[styles.pinnedBadge, { backgroundColor: theme.colors.primaryContainer }]}
                  >
                    <Ionicons name="pin-outline" size={12} color={theme.colors.primary} />
                    <Text style={[styles.pinnedText, { color: theme.colors.primary }]}>
                      {t('pinned')}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text selectable style={[styles.noteTitle, { color: theme.colors.text }]}>
                {title}
              </Text>
              <Text selectable style={[styles.noteBody, { color: theme.colors.text }]}>
                {content}
              </Text>
              <Text style={[styles.noteDates, { color: theme.colors.textTertiary }]}>
                {t('note_dates', {
                  updated: dateFormatter.format(updatedAt),
                  created: dateFormatter.format(createdAt),
                })}
              </Text>
            </View>
          ) : (
            <View>
              <View style={styles.editControls}>
                <MotionPressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isPinned }}
                  onPress={() => setIsPinned((value) => !value)}
                  style={[
                    styles.editChip,
                    {
                      backgroundColor: isPinned
                        ? theme.colors.primaryContainer
                        : theme.colors.backgroundElevated,
                      borderColor: isPinned ? theme.colors.primary : theme.colors.divider,
                      minHeight: layout.minTouchTarget,
                    },
                  ]}
                >
                  <Ionicons
                    name="pin-outline"
                    size={14}
                    color={isPinned ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.editChipText,
                      { color: isPinned ? theme.colors.primary : theme.colors.textSecondary },
                    ]}
                  >
                    {t('pinned')}
                  </Text>
                </MotionPressable>
                <MotionPressable
                  accessibilityLabel={t('select_color')}
                  accessibilityRole="button"
                  onPress={() => setShowColorPicker(true)}
                  style={[
                    styles.editChip,
                    {
                      backgroundColor: theme.colors.backgroundElevated,
                      borderColor: theme.colors.divider,
                      minHeight: layout.minTouchTarget,
                    },
                  ]}
                >
                  <View
                    style={[styles.colorSwatch, { backgroundColor: colors[selectedColorName] }]}
                  />
                  <Text style={[styles.editChipText, { color: theme.colors.textSecondary }]}>
                    {t(`note_color_${selectedColorName}`)}
                  </Text>
                </MotionPressable>
              </View>

              <TextInput
                autoFocus={mode === 'create'}
                maxLength={100}
                onChangeText={setTitle}
                placeholder={t('note_title')}
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.titleInput,
                  {
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.inputBorder,
                    color: theme.colors.text,
                  },
                ]}
                testID="note-title-input"
                value={title}
              />
              <TextInput
                multiline
                onChangeText={setContent}
                placeholder={t('note_content')}
                placeholderTextColor={theme.colors.textTertiary}
                style={[
                  styles.bodyInput,
                  {
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.inputBorder,
                    color: theme.colors.text,
                  },
                ]}
                testID="note-content-input"
                textAlignVertical="top"
                value={content}
              />
            </View>
          )}
        </KeyboardAwareScrollView>
      </View>

      <BottomSheet
        visible={showColorPicker}
        onClose={() => setShowColorPicker(false)}
        title={t('select_color')}
      >
        {(Object.keys(colors) as NoteColorName[]).map((colorName) => (
          <BottomSheetOption
            icon="ellipse"
            iconColor={colorName === 'default' ? theme.colors.primary : colors[colorName]}
            key={colorName}
            label={t(`note_color_${colorName}`)}
            onPress={() => {
              setSelectedColorName(colorName);
              setShowColorPicker(false);
            }}
            selected={selectedColorName === colorName}
          />
        ))}
      </BottomSheet>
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
  headerButton: {
    width: DesignSystem.layout.touchTarget.comfortable,
    height: DesignSystem.layout.touchTarget.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: { flexDirection: 'row', marginLeft: 'auto' },
  headerTitle: {
    ...DesignSystem.text('subtitle'),
    flex: 1,
    marginLeft: DesignSystem.spacing.xs,
  },
  headerSave: {
    ...DesignSystem.text('labelSmall'),
    fontFamily: DesignSystem.fonts.mainSemiBold,
  },
  scrollContent: {
    paddingBottom: DesignSystem.spacing.xxl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.s,
    marginTop: DesignSystem.spacing.m,
    marginBottom: DesignSystem.spacing.m,
  },
  colorChip: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.xs,
    paddingHorizontal: DesignSystem.spacing.s,
    borderRadius: DesignSystem.radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  colorChipText: {
    ...DesignSystem.text('caption'),
  },
  pinnedBadge: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.xs,
    paddingHorizontal: DesignSystem.spacing.s,
    borderRadius: DesignSystem.radii.pill,
  },
  pinnedText: {
    ...DesignSystem.text('caption'),
  },
  noteTitle: {
    ...DesignSystem.text('headline'),
    marginBottom: DesignSystem.spacing.l,
  },
  noteBody: {
    ...DesignSystem.text('body'),
  },
  noteDates: {
    ...DesignSystem.text('caption'),
    marginTop: DesignSystem.spacing.xl,
  },
  editControls: {
    flexDirection: 'row',
    gap: DesignSystem.spacing.s,
    marginTop: DesignSystem.spacing.m,
    marginBottom: DesignSystem.spacing.l,
  },
  editChip: {
    borderWidth: 1,
    borderRadius: DesignSystem.radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: DesignSystem.spacing.s,
    paddingHorizontal: DesignSystem.spacing.m,
  },
  editChipText: {
    ...DesignSystem.text('labelSmall'),
  },
  colorSwatch: {
    width: 10,
    height: 10,
    borderRadius: DesignSystem.radii.pill,
  },
  titleInput: {
    ...DesignSystem.text('subtitle'),
    minHeight: DesignSystem.layout.touchTarget.comfortable,
    borderWidth: 1,
    borderRadius: DesignSystem.radii.medium,
    paddingHorizontal: DesignSystem.spacing.m,
    marginBottom: DesignSystem.spacing.m,
  },
  bodyInput: {
    ...DesignSystem.text('body'),
    minHeight: 320,
    borderWidth: 1,
    borderRadius: DesignSystem.radii.medium,
    padding: DesignSystem.spacing.m,
  },
});

export default NoteDetailScreen;
