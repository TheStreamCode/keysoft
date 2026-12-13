import React from 'react';

import { DEFAULT_AVATAR_SOURCE } from '../../constants/avatar';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { render } from '../../test-utils';

describe('ProfileAvatar', () => {
  it('renders the bundled default avatar when no custom URI is provided', () => {
    const { getByTestId } = render(<ProfileAvatar name="Michael" testID="avatar" />);

    expect(getByTestId('avatar-image').props.source).toBe(DEFAULT_AVATAR_SOURCE);
  });

  it('renders an empty custom URI as the bundled default avatar', () => {
    const { getByTestId } = render(<ProfileAvatar name="Michael" testID="avatar" uri="   " />);

    expect(getByTestId('avatar-image').props.source).toBe(DEFAULT_AVATAR_SOURCE);
  });

  it('renders the custom URI when one is provided', () => {
    const { getByTestId } = render(
      <ProfileAvatar name="Michael" testID="avatar" uri="file:///test-directory/avatar.png" />,
    );

    expect(getByTestId('avatar-image').props.source).toEqual({
      uri: 'file:///test-directory/avatar.png',
    });
  });

  it('keeps the accessibility label and circular geometry', () => {
    const { getByTestId } = render(<ProfileAvatar name="Michael" size={64} testID="avatar" />);

    const container = getByTestId('avatar');
    expect(container.props.accessibilityLabel).toBe('Michael');

    const style = Array.isArray(container.props.style)
      ? Object.assign({}, ...container.props.style)
      : container.props.style;
    expect(style.width).toBe(64);
    expect(style.height).toBe(64);
    expect(style.borderRadius).toBe(32);
  });
});
