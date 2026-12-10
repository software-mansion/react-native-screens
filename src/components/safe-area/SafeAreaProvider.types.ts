import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Props for {@link SafeAreaProvider}.
 *
 * @experimental
 */
export interface SafeAreaProviderProps {
  /**
   * Content of the provider.
   *
   * @platform android, ios
   */
  children?: ReactNode;
  /**
   * Style of the provider's own view.
   *
   * @platform android, ios
   */
  style?: StyleProp<ViewStyle> | undefined;
  /**
   * Id that a `SafeAreaView` inside the provider can pass as `providerId` to get
   * its insets from the provider.
   *
   * @remarks
   * The id cannot be changed after the provider is mounted. A later change is
   * ignored, with a warning in development.
   *
   * @platform android, ios
   */
  safeAreaProviderId: string;
}
