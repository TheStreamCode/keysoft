import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { PROFILE_AVATAR_EXTENSIONS, PROFILE_AVATAR_FILE_PREFIX } from '../constants/avatar';
import Logger from './logger';

/**
 * Best-effort removal of every persisted custom avatar file.
 *
 * Web stores the avatar in preferences only, and a failed cleanup must never
 * block saving the profile or resetting the app, so errors are logged and
 * swallowed per extension.
 */
export async function deletePersistedProfileAvatars(): Promise<void> {
  if (Platform.OS === 'web') return;

  for (const extension of PROFILE_AVATAR_EXTENSIONS) {
    try {
      const file = new File(Paths.document, `${PROFILE_AVATAR_FILE_PREFIX}${extension}`);
      if (file.exists) {
        file.delete();
      }
    } catch (error) {
      Logger.warn(`Unable to remove the stored profile avatar (${extension})`, error);
    }
  }
}
