import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SafeAreaViewEdge } from './SafeAreaView.types';

/**
 * How a {@link SafeAreaProvider} combines the additional inset of an edge with
 * the inset that the provider has on that edge.
 *
 * @remarks
 * The following values are supported:
 * - `'additive'` — the additional inset is added to the inset of the provider.
 * - `'maximum'` — the larger of the additional inset and the inset of the
 *   provider is used.
 */
export type SafeAreaAdditionalInsetMode = 'additive' | 'maximum';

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
  /**
   * Insets that the provider adds for the views inside it, measured from the
   * edges of the provider.
   *
   * @remarks
   * {@link SafeAreaProviderProps.additionalSafeAreaInsetsMode | additionalSafeAreaInsetsMode}
   * sets how the inset of each edge is combined with the inset that the
   * provider has on that edge. `start` and `end` follow the layout direction
   * of the provider. A value below 0 counts as 0.
   *
   * On iOS, all views inside the provider get the insets, also the native
   * ones (a navigation bar, a tab bar, a scroll view). On Android, the window
   * insets do not change, so only the views that read the insets of a
   * provider get them (a `SafeAreaView`).
   *
   * @defaultValue 0 on each edge.
   * @platform android, ios
   */
  additionalSafeAreaInsets?:
    | Readonly<Partial<Record<SafeAreaViewEdge, number>>>
    | undefined;
  /**
   * How the inset of each edge of
   * {@link SafeAreaProviderProps.additionalSafeAreaInsets | additionalSafeAreaInsets}
   * is combined with the inset that the provider has on that edge.
   *
   * @defaultValue `'additive'` on each edge.
   * @platform android, ios
   */
  additionalSafeAreaInsetsMode?:
    | Readonly<Partial<Record<SafeAreaViewEdge, SafeAreaAdditionalInsetMode>>>
    | undefined;
}
