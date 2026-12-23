// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeAreaView.tsx
'use client';

import React from 'react';
import { LegacySafeAreaViewProps } from './LegacySafeAreaView.types';
import LegacySafeAreaViewNativeComponent, {
  NativeProps as LegacySafeAreaViewNativeComponentProps,
} from '../../../fabric/legacy/LegacySafeAreaViewNativeComponent';
import { StyleSheet } from 'react-native';

/**
 * Component that handles the safe area.
 *
 * @remarks
 * The insets are applied as margins on the edges selected with
 * {@link LegacySafeAreaViewProps.edges | edges}. The view fills its parent
 * (`flex: 1`) unless its `style` says otherwise.
 *
 * @platform android, ios
 * @experimental
 */
export function LegacySafeAreaView(props: LegacySafeAreaViewProps) {
  return (
    <LegacySafeAreaViewNativeComponent
      {...props}
      style={[styles.flex, props.style]}
      edges={getNativeEdgesProp(props.edges)}
    />
  );
}

function getNativeEdgesProp(
  edges: LegacySafeAreaViewProps['edges'],
): LegacySafeAreaViewNativeComponentProps['edges'] {
  return {
    top: false,
    bottom: false,
    left: false,
    right: false,
    ...edges,
  };
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
