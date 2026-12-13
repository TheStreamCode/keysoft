import * as ExpoClipboard from 'expo-clipboard';
import { ClipboardService } from '../../services/utils/clipboardService';
import Logger from '../../utils/logger';

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn(() => Promise.resolve(true)),
  getStringAsync: jest.fn(() => Promise.resolve('secret-password')),
}));

jest.mock('../../services/utils/notificationService', () => ({
  __esModule: true,
  default: {
    initialize: jest.fn(() => Promise.resolve()),
    cancelNotification: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));

const SENSITIVE_OPTIONS = {
  android: { isSensitive: true },
  ios: { localOnly: true },
};

describe('ClipboardService secret handling', () => {
  const mockSetStringAsync = ExpoClipboard.setStringAsync as jest.Mock;
  const mockGetStringAsync = ExpoClipboard.getStringAsync as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    ClipboardService.clearAllTimeouts();
  });

  afterEach(() => {
    jest.useRealTimers();
    ClipboardService.clearAllTimeouts();
    jest.restoreAllMocks();
  });

  it('marks copied secrets as sensitive and local-only', async () => {
    await ClipboardService.copyToClipboard('secret-password');

    expect(mockSetStringAsync).toHaveBeenCalledWith('secret-password', SENSITIVE_OPTIONS);
  });

  it('does not mark non-secret plain text as sensitive', async () => {
    await ClipboardService.copyPlainText('support@mikesoft.it');

    expect(mockSetStringAsync).toHaveBeenCalledWith('support@mikesoft.it');
    expect(mockSetStringAsync).not.toHaveBeenCalledWith('support@mikesoft.it', expect.anything());
  });

  it('does not leave an unhandled rejection when the auto-clear fails', async () => {
    const warnSpy = jest.spyOn(Logger, 'warn').mockImplementation(() => undefined);
    mockGetStringAsync.mockRejectedValueOnce(new Error('clipboard unavailable'));

    await ClipboardService.copyToClipboard('secret-password', 'failing-clear');
    await jest.advanceTimersByTimeAsync(60_000);

    expect(warnSpy).toHaveBeenCalledWith(
      'ClipboardService: Impossibile cancellare la clipboard allo scadere',
      expect.any(Error),
    );
    expect(jest.getTimerCount()).toBe(0);
  });
});
