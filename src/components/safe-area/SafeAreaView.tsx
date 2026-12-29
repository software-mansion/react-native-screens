// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeAreaView.tsx
'use client';

import React from 'react';
import type {
  SafeAreaViewEdgeMode,
  SafeAreaViewProps,
} from './SafeAreaView.types';
import SafeAreaViewNativeComponent, {
  NativeProps as SafeAreaViewNativeComponentProps,
} from '../../fabric/safe-area/SafeAreaViewNativeComponent';
import { StyleSheet } from 'react-native';
import { resolvePaddingPerEdge } from './utils';

/**
 * Component that handles the safe area.
 *
 * @remarks
 * The insets are applied as padding on the edges selected with
 * {@link SafeAreaViewProps.edges | edges}. The view fills its parent
 * (`flex: 1`) unless its `style` says otherwise.
 *
 * @platform android, ios
 * @experimental
 */
export function SafeAreaView(props: SafeAreaViewProps) {
  const { style, edges, ...rest } = props;

  const nativeStyle = resolvePaddingPerEdge(style);

  return (
    <SafeAreaViewNativeComponent
      {...rest}
      style={[styles.flex, nativeStyle]}
      edges={getNativeEdgesProp(edges)}
    />
  );
}

function getNativeEdgesProp(
  edges: SafeAreaViewProps['edges'],
): SafeAreaViewNativeComponentProps['edges'] {
  return {
    top: mapEdgeModeToNative(edges?.top),
    bottom: mapEdgeModeToNative(edges?.bottom),
    start: mapEdgeModeToNative(edges?.start),
    end: mapEdgeModeToNative(edges?.end),
  };
}

function mapEdgeModeToNative(mode: SafeAreaViewEdgeMode | undefined) {
  return mode === undefined || mode === 'none' ? 'off' : mode;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
