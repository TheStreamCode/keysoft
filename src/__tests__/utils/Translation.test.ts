import { resetTranslator, setTranslator, translate } from '../../utils/translation';

describe('translation helper', () => {
  afterEach(() => {
    resetTranslator();
  });

  it('falls back to English before a provider installs its translator', () => {
    expect(translate('external_link_error')).toBe('The link could not be opened.');
    expect(translate('password_limit_reached_message', { limit: 1000 })).toBe(
      'You have reached the maximum limit of 1000 saved passwords. Delete some passwords before adding more.',
    );
  });

  it('uses the installed translator and interpolates parameters', () => {
    setTranslator((key, params) => `${key}:${params?.limit ?? ''}`);

    expect(translate('password_limit_reached_message', { limit: 42 })).toBe(
      'password_limit_reached_message:42',
    );
  });

  it('falls back to English when the installed translator returns an empty string', () => {
    setTranslator(() => '');

    expect(translate('biometric_cancel_label')).toBe('Cancel');
  });

  it('returns the key when no translation exists', () => {
    expect(translate('missing_key')).toBe('missing_key');
  });
});
