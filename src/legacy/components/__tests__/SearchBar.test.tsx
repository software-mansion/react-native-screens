import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import SearchBar from '../SearchBar';

// Simulate a platform without a native search bar (anything but iOS and Android).
jest.mock('../../../utils', () => ({
  ...jest.requireActual('../../../utils'),
  isSearchBarAvailableForCurrentPlatform: false,
}));

describe('SearchBar on a platform without a native search bar', () => {
  it('renders a View and does not throw', () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    let renderer: ReactTestRenderer | undefined;
    expect(() => {
      act(() => {
        renderer = create(<SearchBar />);
      });
    }).not.toThrow();
    expect(renderer?.toJSON()).toMatchObject({ type: 'View' });
  });
});
