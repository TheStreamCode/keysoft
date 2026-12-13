/**
 * Bundled default profile avatar.
 *
 * The neon artwork is supplied by the project owner and ships with the app, so
 * the default identity never depends on the network or on a previously stored
 * image. A custom avatar replaces it only while the user keeps one.
 */
export const DEFAULT_AVATAR_SOURCE = require('../../assets/default-avatar.png');

/** File prefix used for the single persisted custom avatar. */
export const PROFILE_AVATAR_FILE_PREFIX = 'keysoft-profile-avatar';

/** Extensions the picker may persist for a custom avatar. */
export const PROFILE_AVATAR_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.heic'] as const;
