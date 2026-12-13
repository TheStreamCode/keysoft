/**
 * Bundled typefaces for the Nocturne Sharpened design system.
 *
 * IBM Plex Sans carries the interface and IBM Plex Mono carries secrets, PINs and
 * license text. Files are bundled with the app and loaded through `expo-font`, so
 * no runtime network request is involved. Each weight is registered as its own
 * family: React Native does not select static weight files from a single family
 * name on Android, and this keeps rendering identical on Android, iOS and web.
 */
export const FONT_FAMILIES = {
  sansRegular: 'IBMPlexSans-Regular',
  sansMedium: 'IBMPlexSans-Medium',
  sansSemiBold: 'IBMPlexSans-SemiBold',
  sansBold: 'IBMPlexSans-Bold',
  monoRegular: 'IBMPlexMono-Regular',
  monoMedium: 'IBMPlexMono-Medium',
} as const;

export type FontFamilyName = (typeof FONT_FAMILIES)[keyof typeof FONT_FAMILIES];

export const FONT_ASSETS: Record<FontFamilyName, number> = {
  [FONT_FAMILIES.sansRegular]: require('../../assets/fonts/IBMPlexSans-Regular.ttf'),
  [FONT_FAMILIES.sansMedium]: require('../../assets/fonts/IBMPlexSans-Medium.ttf'),
  [FONT_FAMILIES.sansSemiBold]: require('../../assets/fonts/IBMPlexSans-SemiBold.ttf'),
  [FONT_FAMILIES.sansBold]: require('../../assets/fonts/IBMPlexSans-Bold.ttf'),
  [FONT_FAMILIES.monoRegular]: require('../../assets/fonts/IBMPlexMono-Regular.ttf'),
  [FONT_FAMILIES.monoMedium]: require('../../assets/fonts/IBMPlexMono-Medium.ttf'),
};

/** Maps a typography token weight to the bundled family that carries it. */
export const FONT_FAMILY_BY_WEIGHT: Record<string, FontFamilyName> = {
  '400': FONT_FAMILIES.sansRegular,
  '500': FONT_FAMILIES.sansMedium,
  '600': FONT_FAMILIES.sansSemiBold,
  '700': FONT_FAMILIES.sansBold,
};
