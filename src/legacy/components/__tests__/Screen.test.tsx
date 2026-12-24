import React from 'react';
import { act, create } from 'react-test-renderer';

import { InnerScreen } from '../Screen';
import TransitionProgressContext from '../../TransitionProgressContext';

describe('InnerScreen', () => {
  it('keeps the TransitionProgressContext value stable across re-renders', () => {
    const seen: unknown[] = [];

    // Memoized so it only re-renders when the context value changes.
    const Consumer = React.memo(function Consumer() {
      seen.push(React.useContext(TransitionProgressContext));
      return null;
    });
    const child = <Consumer />;

    let renderer: ReturnType<typeof create>;
    act(() => {
      renderer = create(
        <InnerScreen enabled isNativeStack activityState={2}>
          {child}
        </InnerScreen>,
      );
    });
    act(() => {
      renderer.update(
        <InnerScreen enabled isNativeStack activityState={2} screenId="a">
          {child}
        </InnerScreen>,
      );
    });

    expect(seen).toHaveLength(1);
    expect(seen[0]).toEqual({
      progress: expect.anything(),
      closing: expect.anything(),
      goingForward: expect.anything(),
    });
  });
});
