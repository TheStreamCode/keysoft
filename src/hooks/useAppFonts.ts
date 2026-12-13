import React from 'react';
import * as Font from 'expo-font';

import { FONT_ASSETS } from '../constants/fonts';
import Logger from '../utils/logger';

/**
 * Loads the bundled IBM Plex families before the first screen renders.
 *
 * A failure is logged without any user data and resolves to `true`, so the app
 * still starts with the platform fallback instead of blocking on typography.
 */
export function useAppFonts(): boolean {
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;

    Font.loadAsync(FONT_ASSETS)
      .catch((error) => {
        Logger.error('Unable to load bundled fonts, using the system fallback', error);
      })
      .finally(() => {
        if (isMounted) setIsReady(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return isReady;
}

export default useAppFonts;
