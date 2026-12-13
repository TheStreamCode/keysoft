import {
  isBackupFileSizeAllowed,
  MAX_BACKUP_FILE_SIZE_BYTES,
  MAX_BACKUP_PASSWORDS,
  validateBackupData,
} from '../../services/import-export/backupValidation';

describe('Backup import validation', () => {
  it('should normalize valid passwords and notes', () => {
    const now = 1625097600000;
    jest.spyOn(Date, 'now').mockReturnValue(now);

    const result = validateBackupData({
      passwords: [
        {
          id: 'password-1',
          title: 'Email',
          username: 'user@example.com',
          password: 'secret',
        },
      ],
      notes: [
        {
          id: 'note-1',
          title: 'Recovery',
          content: 'codes',
        },
      ],
    });

    expect(result.passwords).toEqual([
      expect.objectContaining({
        id: 'password-1',
        title: 'Email',
        username: 'user@example.com',
        password: 'secret',
        createdAt: now,
        updatedAt: now,
      }),
    ]);
    expect(result.notes).toEqual([
      expect.objectContaining({
        id: 'note-1',
        title: 'Recovery',
        content: 'codes',
        createdAt: now,
        updatedAt: now,
        isPinned: false,
      }),
    ]);
  });

  it('trims supplied IDs and regenerates empty or whitespace-only IDs', () => {
    const result = validateBackupData({
      passwords: [
        {
          id: '  password-1  ',
          title: 'Email',
          username: 'user@example.com',
          password: 'secret',
        },
        {
          id: '   ',
          title: 'Bank',
          username: 'user@example.com',
          password: 'secret',
        },
      ],
      notes: [
        {
          id: '',
          title: 'Recovery',
          content: 'codes',
        },
      ],
    });

    expect(result.passwords?.[0].id).toBe('password-1');
    expect(result.passwords?.[1].id).toMatch(/^password_/);
    expect(result.passwords?.[1].id).not.toBe(result.passwords?.[0].id);
    expect(result.notes?.[0].id).toMatch(/^note_/);
  });

  it('keeps every record when a backup repeats an ID', () => {
    const result = validateBackupData({
      passwords: [
        {
          id: 'duplicate-id',
          title: 'First',
          username: 'first@example.com',
          password: 'secret',
        },
        {
          id: 'duplicate-id',
          title: 'Second',
          username: 'second@example.com',
          password: 'secret',
        },
      ],
      notes: [
        {
          id: 'duplicate-note',
          title: 'First note',
          content: 'one',
        },
        {
          id: 'duplicate-note',
          title: 'Second note',
          content: 'two',
        },
      ],
    });

    expect(result.passwords).toHaveLength(2);
    expect(result.passwords?.[0].id).toBe('duplicate-id');
    expect(result.passwords?.[1].id).not.toBe('duplicate-id');
    expect(result.passwords?.map((password) => password.title)).toEqual(['First', 'Second']);
    expect(result.notes).toHaveLength(2);
    expect(result.notes?.[0].id).toBe('duplicate-note');
    expect(result.notes?.[1].id).not.toBe('duplicate-note');
  });

  it('preserves a supplied ID so the import can merge with an existing vault record', () => {
    const result = validateBackupData({
      passwords: [
        {
          id: 'existing-password',
          title: 'Updated',
          username: 'user@example.com',
          password: 'new-secret',
        },
      ],
    });

    expect(result.passwords?.[0].id).toBe('existing-password');
  });

  it('should reject backups without passwords or notes arrays', () => {
    expect(() => validateBackupData({ version: '1.0' })).toThrow('Invalid backup data');
  });

  it('should reject malformed password and note objects', () => {
    expect(() =>
      validateBackupData({
        passwords: [{ title: 'Email', username: 'user@example.com' }],
      }),
    ).toThrow('Invalid backup data');

    expect(() =>
      validateBackupData({
        notes: [{ title: 'Recovery', content: 123 }],
      }),
    ).toThrow('Invalid backup data');
  });

  it('rejects oversized backup collections before import', () => {
    const password = {
      title: 'Email',
      username: 'user@example.com',
      password: 'secret',
    };

    expect(() =>
      validateBackupData({
        passwords: Array.from({ length: MAX_BACKUP_PASSWORDS + 1 }, () => password),
      }),
    ).toThrow('Invalid backup data');
  });

  it('bounds backup file sizes', () => {
    expect(isBackupFileSizeAllowed(undefined)).toBe(false);
    expect(isBackupFileSizeAllowed(MAX_BACKUP_FILE_SIZE_BYTES)).toBe(true);
    expect(isBackupFileSizeAllowed(MAX_BACKUP_FILE_SIZE_BYTES + 1)).toBe(false);
    expect(isBackupFileSizeAllowed(Number.NaN)).toBe(false);
  });
});
