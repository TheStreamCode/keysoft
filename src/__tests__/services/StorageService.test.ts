import * as StorageService from '../../services/storage/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { Password } from '../../models/Password';
import { Note } from '../../models/Note';
import { UserMasterKey } from '../../models/User';
import * as CryptoService from '../../services/crypto/cryptoService';

// Mock SecureStore with constants
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: 'mock-constant-value',
  WHEN_UNLOCKED: 'mock-when-unlocked',
}));

// Mock dependencies
// Mock cryptoService with explicit implementation to avoid read-only property errors
jest.mock('../../services/crypto/cryptoService', () => ({
  encrypt: jest.fn(),
  decrypt: jest.fn(),
  generateSalt: jest.fn(),
  deriveKey: jest.fn(),
  createMasterKeyInfo: jest.fn(),
  verifyMasterPassword: jest.fn(),
}));

describe('StorageService', () => {
  const mockEncryptionKey = '000102030405060708090a0b0c0d0e0f000102030405060708090a0b0c0d0e0f';
  const mockTimestamp = 1625097600000; // Fixed timestamp

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(Date, 'now').mockReturnValue(mockTimestamp);

    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.multiGet as jest.Mock).mockImplementation(async (keys: string[]) =>
      Promise.all(
        keys.map(async (key) => [key, await (AsyncStorage.getItem as jest.Mock)(key)] as const),
      ),
    );
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.multiSet as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.multiRemove as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.clear as jest.Mock).mockResolvedValue(undefined);
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
    (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);

    await StorageService.clearAllData();
    jest.clearAllMocks();

    // Set encryption key for tests
    StorageService.setEncryptionKey(mockEncryptionKey);

    // Mock CryptoService behavior
    (CryptoService.encrypt as jest.Mock).mockImplementation((data, _key) =>
      Promise.resolve(`encrypted-${data}`),
    );
    (CryptoService.decrypt as jest.Mock).mockImplementation((data, _key) =>
      Promise.resolve(data.replace('encrypted-', '')),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Encryption Key', () => {
    it('should treat empty encryption key as unset', () => {
      StorageService.setEncryptionKey('');

      expect(StorageService.getEncryptionKey()).toBeNull();
      expect(StorageService.isEncryptionKeySet()).toBe(false);
    });

    it('should report encryption key set when non-empty', () => {
      StorageService.setEncryptionKey('test-key');

      expect(StorageService.getEncryptionKey()).toBe('test-key');
      expect(StorageService.isEncryptionKeySet()).toBe(true);
    });
  });

  describe('Master Key Info', () => {
    it('does not update the cached verifier when SecureStore persistence fails', async () => {
      const currentInfo: UserMasterKey = {
        salt: 'current-salt',
        iterations: 2,
        memory: 19456,
        verifier: 'current-verifier',
      };
      const nextInfo: UserMasterKey = {
        salt: 'next-salt',
        iterations: 2,
        memory: 19456,
        verifier: 'next-verifier',
      };

      await StorageService.saveMasterKeyInfo(currentInfo);
      (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(
        new Error('SecureStore unavailable'),
      );

      await expect(StorageService.saveMasterKeyInfo(nextInfo)).rejects.toThrow(
        'SecureStore unavailable',
      );
      await expect(StorageService.getMasterKeyInfo()).resolves.toEqual(currentInfo);
    });

    it('deletes verifier metadata before clearing its cache', async () => {
      const currentInfo: UserMasterKey = {
        salt: 'current-salt',
        iterations: 2,
        memory: 19456,
        verifier: 'current-verifier',
      };
      await StorageService.saveMasterKeyInfo(currentInfo);

      await StorageService.deleteMasterKeyInfo();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('keysoft_master_key_info');
      await expect(StorageService.getMasterKeyInfo()).resolves.toBeNull();
    });
  });

  describe('User Preferences', () => {
    it('should save and load user preferences', async () => {
      const prefs = { username: 'Test User', theme: 'dark' };

      await StorageService.saveUserPreferences(prefs as any);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        expect.stringContaining('user_preferences'),
        JSON.stringify(prefs),
      );
    });

    it('returns defensive copies of nested preference objects', async () => {
      const preferences = await StorageService.getUserPreferences();
      preferences.passwordGeneratorSettings.length = 99;

      const unchangedPreferences = await StorageService.getUserPreferences();

      expect(unchangedPreferences.passwordGeneratorSettings.length).toBe(16);
    });
  });

  describe('Passwords', () => {
    const mockPassword: Password = {
      id: '1',
      title: 'Test Site',
      username: 'user',
      password: 'secret-password',
      website: 'example.com',
      category: 'social',
      createdAt: 1625097600000,
      updatedAt: 1625097600000,
    };

    it('should save a password encrypted', async () => {
      // Mock existing passwords
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));

      await StorageService.savePassword(mockPassword);

      expect(CryptoService.encrypt).toHaveBeenCalledWith(
        JSON.stringify([mockPassword]),
        mockEncryptionKey,
      );

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        expect.stringContaining('passwords'),
        expect.stringContaining('encrypted-'),
      );
    });

    it('does not expose a password in memory when persistence fails', async () => {
      (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('disk full'));

      await expect(StorageService.savePassword(mockPassword)).rejects.toThrow('disk full');

      await expect(StorageService.getAllPasswords()).resolves.toEqual([]);
    });

    it('does not clear passwords without an active vault key', async () => {
      await StorageService.savePassword(mockPassword);
      StorageService.setEncryptionKey('');
      jest.clearAllMocks();

      await expect(StorageService.clearAllPasswords()).rejects.toThrow('Encryption key not set');
      expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
      await expect(StorageService.getAllPasswords()).resolves.toEqual([mockPassword]);
    });

    it('should retrieve decrypted passwords', async () => {
      // Mock stored encrypted data
      const storedData = `encrypted-${JSON.stringify([mockPassword])}`;
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key && key.includes('passwords')) return Promise.resolve(storedData);
        return Promise.resolve(null);
      });

      // Force reload from storage to populate cache with decrypted data
      await StorageService.initDatabase();

      const passwords = await StorageService.getAllPasswords();

      expect(CryptoService.decrypt).toHaveBeenCalledWith(storedData, mockEncryptionKey);
      expect(passwords).toHaveLength(1);
      expect(passwords[0].id).toBe(mockPassword.id);
    });

    it('should immediately encrypt legacy plaintext passwords and notes when an encryption key is set', async () => {
      const legacyPasswords = [mockPassword];
      const legacyNotes: Note[] = [
        {
          id: 'note-1',
          title: 'Legacy Note',
          content: 'Plain secret',
          createdAt: mockTimestamp,
          updatedAt: mockTimestamp,
          color: '#ffffff',
          isPinned: false,
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key.includes('passwords')) return Promise.resolve(JSON.stringify(legacyPasswords));
        if (key.includes('notes')) return Promise.resolve(JSON.stringify(legacyNotes));
        return Promise.resolve(null);
      });

      await StorageService.initDatabase();

      expect(CryptoService.encrypt).toHaveBeenCalledWith(
        JSON.stringify(legacyPasswords),
        mockEncryptionKey,
      );
      expect(CryptoService.encrypt).toHaveBeenCalledWith(
        JSON.stringify(legacyNotes),
        mockEncryptionKey,
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        expect.stringContaining('passwords'),
        `encrypted-${JSON.stringify(legacyPasswords)}`,
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        expect.stringContaining('notes'),
        `encrypted-${JSON.stringify(legacyNotes)}`,
      );
    });
  });

  describe('Biometric Keys', () => {
    it('should save the biometric key behind device authentication', async () => {
      await StorageService.saveBiometricKey(mockEncryptionKey);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'keysoft_biometric_key',
        mockEncryptionKey,
        expect.objectContaining({
          requireAuthentication: true,
          keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
          authenticationPrompt: expect.any(String),
        }),
      );
    });

    it('should reject biometric keys that are not 64-character hex strings', async () => {
      await expect(StorageService.saveBiometricKey('not-a-derived-key')).rejects.toThrow(
        'Invalid biometric key format',
      );
      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    });

    it('should read the biometric key behind device authentication', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(mockEncryptionKey);

      const result = await StorageService.getBiometricKey();

      expect(result).toBe(mockEncryptionKey);
      expect(SecureStore.getItemAsync).toHaveBeenCalledWith(
        'keysoft_biometric_key',
        expect.objectContaining({
          requireAuthentication: true,
          authenticationPrompt: expect.any(String),
        }),
      );
    });

    it('should delete any legacy biometric key', async () => {
      await StorageService.deleteBiometricKey();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('keysoft_biometric_key');
    });
  });

  describe('Re-Encryption', () => {
    it('should re-encrypt all data with new key', async () => {
      const newKey = 'new-encryption-key';

      // Mock existing data
      const mockPassword: Password = {
        id: '1',
        title: 'Test',
        username: 'user',
        password: 'pw',
        website: 'web',
        category: 'cat',
        createdAt: 0,
        updatedAt: 0,
      };

      // Setup mock returns for encrypt
      (CryptoService.encrypt as jest.Mock).mockImplementation((data, key) => {
        if (key === newKey) return Promise.resolve(`new-encrypted-${data}`);
        return Promise.resolve(`encrypted-${data}`);
      });

      // Pre-load cache with decrypted data (as if user is logged in)
      // We need to bypass the private cache mechanism by mocking getAllPasswords/Notes or assuming they use the cache variable we can't access directly.
      // Since we can't access the private 'cache' variable, we rely on the fact that initDatabase populates it.
      // But initDatabase calls decrypt.

      // Let's simulate that initDatabase has run and populated the cache
      // We do this by spying on internal logic if possible, or by trusting the public API.
      // Ideally, we'd add data via savePassword first.
      await StorageService.savePassword(mockPassword);

      // Clear previous calls to focus on re-encryption
      jest.clearAllMocks();

      await StorageService.reEncryptAllData(newKey);

      // Verify passwords re-encrypted with new key
      expect(CryptoService.encrypt).toHaveBeenCalledWith(
        expect.any(String), // The stringified passwords
        newKey,
      );

      expect(AsyncStorage.multiSet).toHaveBeenCalledWith(
        expect.arrayContaining([
          [expect.stringContaining('passwords'), expect.stringContaining('new-encrypted-')],
          [expect.stringContaining('notes'), expect.stringContaining('new-encrypted-')],
        ]),
      );

      // Verify internal key update by checking if a new password save uses the new key
      const newPassword: Password = {
        id: '2',
        title: 'New Pass',
        username: 'user',
        password: 'pw',
        website: 'web',
        category: 'cat',
        createdAt: 0,
        updatedAt: 0,
      };

      jest.clearAllMocks();
      await StorageService.savePassword(newPassword);

      expect(CryptoService.encrypt).toHaveBeenCalledWith(expect.any(String), newKey);
    });
  });

  describe('Backup import', () => {
    const existingPassword: Password = {
      id: 'existing-password',
      title: 'Existing',
      username: 'user',
      password: 'old-secret',
      createdAt: mockTimestamp,
      updatedAt: mockTimestamp,
    };
    const importedNote: Note = {
      id: 'imported-note',
      title: 'Imported',
      content: 'Secret note',
      createdAt: mockTimestamp,
      updatedAt: mockTimestamp,
    };

    it('encrypts password and note collections before one storage write', async () => {
      await StorageService.savePassword(existingPassword);
      jest.clearAllMocks();

      const updatedPassword = { ...existingPassword, password: 'new-secret' };
      const result = await StorageService.importBackupData({
        passwords: [updatedPassword],
        notes: [importedNote],
      });

      expect(result).toEqual({ passwords: 1, notes: 1 });
      expect(AsyncStorage.multiSet).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.multiSet).toHaveBeenCalledWith(
        expect.arrayContaining([
          [expect.stringContaining('passwords'), expect.stringContaining('encrypted-')],
          [expect.stringContaining('notes'), expect.stringContaining('encrypted-')],
        ]),
      );
      await expect(StorageService.getAllPasswords()).resolves.toEqual([updatedPassword]);
      await expect(StorageService.getNotes()).resolves.toEqual([importedNote]);
    });

    it('keeps both caches unchanged when the combined persistence fails', async () => {
      await StorageService.savePassword(existingPassword);
      (AsyncStorage.multiSet as jest.Mock).mockRejectedValueOnce(new Error('disk full'));

      await expect(
        StorageService.importBackupData({
          passwords: [{ ...existingPassword, password: 'new-secret' }],
          notes: [importedNote],
        }),
      ).rejects.toThrow('disk full');

      await expect(StorageService.getAllPasswords()).resolves.toEqual([existingPassword]);
      await expect(StorageService.getNotes()).resolves.toEqual([]);
    });

    it('rejects duplicate record IDs instead of silently dropping an imported record', async () => {
      await StorageService.savePassword(existingPassword);
      jest.clearAllMocks();

      await expect(
        StorageService.importBackupData({
          passwords: [existingPassword, { ...existingPassword, title: 'Duplicate' }],
        }),
      ).rejects.toThrow('Duplicate record ID');
      expect(CryptoService.encrypt).not.toHaveBeenCalled();
      expect(AsyncStorage.multiSet).not.toHaveBeenCalled();
    });

    it('localizes the password limit error with the configured limit', async () => {
      const importedPasswords = Array.from(
        { length: StorageService.MAX_PASSWORDS_LIMIT },
        (_, index): Password => ({
          ...existingPassword,
          id: `imported-${index}`,
        }),
      );
      await StorageService.importBackupData({ passwords: importedPasswords });

      await expect(
        StorageService.savePassword({ ...existingPassword, id: 'one-too-many' }),
      ).rejects.toThrow(
        `You have reached the maximum limit of ${StorageService.MAX_PASSWORDS_LIMIT} saved passwords.`,
      );
    });

    it('rejects an import whose merged password set exceeds the vault limit', async () => {
      await StorageService.savePassword(existingPassword);
      const importedPasswords = Array.from(
        { length: StorageService.MAX_PASSWORDS_LIMIT },
        (_, index): Password => ({
          ...existingPassword,
          id: `imported-${index}`,
        }),
      );
      jest.clearAllMocks();

      await expect(
        StorageService.importBackupData({ passwords: importedPasswords }),
      ).rejects.toThrow('Password limit');
      expect(CryptoService.encrypt).not.toHaveBeenCalled();
      expect(AsyncStorage.multiSet).not.toHaveBeenCalled();
    });
  });

  describe('Notes', () => {
    const mockNote: Note = {
      id: '1',
      title: 'Test Note',
      content: 'Secret content',
      createdAt: 1625097600000,
      updatedAt: 1625097600000,
      color: '#ffffff',
      isPinned: false,
    };

    it('should save a note encrypted', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify([]));

      await StorageService.saveNote(mockNote);

      expect(CryptoService.encrypt).toHaveBeenCalledWith(
        JSON.stringify([mockNote]),
        mockEncryptionKey,
      );
    });

    it('does not clear notes without an active vault key', async () => {
      await StorageService.saveNote(mockNote);
      StorageService.setEncryptionKey('');
      jest.clearAllMocks();

      await expect(StorageService.clearAllNotes()).rejects.toThrow('Encryption key not set');
      expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
      await expect(StorageService.getNotes()).resolves.toEqual([mockNote]);
    });
  });

  describe('Data reset', () => {
    it('removes only Keysoft-owned AsyncStorage records, including notification history', async () => {
      const stored = new Map<string, string>([
        ['keysoft_notifications', JSON.stringify([{ id: 'notification-1', read: false }])],
      ]);
      (AsyncStorage.multiRemove as jest.Mock).mockImplementation(async (keys: string[]) => {
        keys.forEach((key) => stored.delete(key));
      });

      await StorageService.clearAllData();

      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(
        expect.arrayContaining([
          'keysoft_user_preferences',
          'keysoft_passwords',
          'keysoft_categories',
          'keysoft_notes',
          'keysoft_notifications',
        ]),
      );
      expect(AsyncStorage.clear).not.toHaveBeenCalled();
      expect(stored.size).toBe(0);
    });

    it('deletes every persisted custom avatar file during reset', async () => {
      const deleteSpy = jest.spyOn(File.prototype, 'delete');

      await StorageService.clearAllData();

      expect(deleteSpy).toHaveBeenCalledTimes(5);
    });

    it('still clears the remaining avatar files when one deletion fails', async () => {
      const deleteSpy = jest.spyOn(File.prototype, 'delete').mockImplementationOnce(() => {
        throw new Error('avatar file is busy');
      });

      await expect(StorageService.clearAllData()).resolves.toBeUndefined();
      expect(deleteSpy).toHaveBeenCalledTimes(5);
    });
  });

  describe('Serialised vault writes', () => {
    const buildPassword = (id: string): Password => ({
      id,
      title: `Title ${id}`,
      username: 'user',
      password: `secret-${id}`,
      createdAt: 0,
      updatedAt: 0,
    });

    it('does not lose a password when two saves start from the same snapshot', async () => {
      const persisted = new Map<string, string>();
      (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string, value: string) => {
        const records = JSON.parse(value.replace('encrypted-', '')) as Password[];
        // The first save is the slow write. Without serialisation the second save
        // commits first from the same empty snapshot and is then overwritten by the
        // first save's stale snapshot: the last writer silently drops the other record.
        await new Promise((resolve) =>
          setTimeout(resolve, records.some((record) => record.id === 'first') ? 20 : 1),
        );
        persisted.set(key, value);
      });

      await Promise.all([
        StorageService.savePassword(buildPassword('first')),
        StorageService.savePassword(buildPassword('second')),
      ]);

      const persistedPasswords = JSON.parse(
        (persisted.get('keysoft_passwords') as string).replace('encrypted-', ''),
      ) as Password[];
      expect(persistedPasswords.map((record) => record.id)).toEqual(['first', 'second']);
      await expect(StorageService.getAllPasswords()).resolves.toHaveLength(2);
    });

    it('runs a queued save after a concurrent re-encryption and uses the new key', async () => {
      await StorageService.savePassword(buildPassword('existing'));
      jest.clearAllMocks();
      (CryptoService.encrypt as jest.Mock).mockImplementation((data: string, _key: string) =>
        Promise.resolve(`encrypted-${data}`),
      );
      let stagedSnapshotTaken = false;
      (AsyncStorage.multiSet as jest.Mock).mockImplementation(async () => {
        stagedSnapshotTaken = true;
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const newKey = '1112131415161718191a1b1c1d1e1f201112131415161718191a1b1c1d1e1f20';
      const rekey = StorageService.reEncryptAllData(newKey);
      // Let the re-encryption take its snapshot and acquire the collection locks before
      // the save starts; the save must then wait and encrypt with the new key.
      while (!stagedSnapshotTaken) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      const queuedSave = StorageService.savePassword(buildPassword('queued'));
      await Promise.all([rekey, queuedSave]);

      const queuedSaveEncrypt = (CryptoService.encrypt as jest.Mock).mock.calls.find(
        ([data]) => typeof data === 'string' && data.includes('"id":"queued"'),
      );
      expect(queuedSaveEncrypt?.[1]).toBe(newKey);

      const storedIds = (await StorageService.getAllPasswords()).map((record) => record.id);
      expect(storedIds).toEqual(['existing', 'queued']);
    });

    it('keeps the write queue usable after a failed persistence', async () => {
      (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('disk full'));

      await expect(StorageService.savePassword(buildPassword('failed'))).rejects.toThrow(
        'disk full',
      );

      await StorageService.savePassword(buildPassword('after'));

      const storedIds = (await StorageService.getAllPasswords()).map((record) => record.id);
      expect(storedIds).toEqual(['after']);
    });
  });
});
