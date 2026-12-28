'use client';

import React from 'react';
import { StyleSheet } from 'react-native';
import SafeAreaProviderNativeComponent from '../../fabric/safe-area/SafeAreaProviderNativeComponent';
import type { SafeAreaProviderProps } from './SafeAreaProvider.types';
import { useSafeAreaProviderId } from './useSafeAreaProviderId';

/**
 * View that a `SafeAreaView` inside it can name as the source of its insets.
 *
 * @remarks
 * The insets of the provider are the insets for the position of the provider.
 * A `SafeAreaView` that passes the id of the provider as
 * {@link SafeAreaViewProps.providerId | providerId} gets them for its own
 * position in the provider.
 *
 * @platform android, ios
 * @experimental
 */
export function SafeAreaProvider(props: SafeAreaProviderProps) {
  const { safeAreaProviderId, style, ...rest } = props;

  const initialSafeAreaProviderId = useSafeAreaProviderId(safeAreaProviderId);

  return (
    <SafeAreaProviderNativeComponent
      {...rest}
      style={[styles.flex, style]}
      safeAreaProviderId={initialSafeAreaProviderId}
    />
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
