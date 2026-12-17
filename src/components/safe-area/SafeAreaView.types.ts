// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeArea.types.ts
import { ViewProps } from 'react-native';

/**
 * Edge of a view. `start` and `end` follow the layout direction of the view.
 */
export type SafeAreaViewEdge = 'top' | 'bottom' | 'start' | 'end';

/**
 * How a {@link SafeAreaView} combines the inset of an edge with the view's own
 * padding on that edge.
 *
 * @remarks
 * The following values are supported:
 * - `'off'` — the edge is not inset.
 * - `'additive'` — the inset is added to the own value.
 * - `'maximum'` — the larger of the inset and the own value is used.
 */
export type SafeAreaViewEdgeMode = 'off' | 'additive' | 'maximum';

/**
 * Props for {@link SafeAreaView}.
 *
 * @experimental
 */
export interface SafeAreaViewProps extends ViewProps {
  /**
   * Edges of the view that are inset by the safe area, and how the inset of
   * each is combined with the view's own padding.
   *
   * @remarks
   * An edge that is not listed is `'off'`. `start` and `end` follow the
   * layout direction of the view.
   *
   * On an edge that has an inset, an own value that is not a number (a
   * percentage, `'auto'`) counts as 0, because it is resolved only during
   * layout and cannot be combined with the inset before that.
   *
   * @defaultValue No edge is inset.
   * @platform android, ios
   */
  edges?:
    | Readonly<Partial<Record<SafeAreaViewEdge, SafeAreaViewEdgeMode>>>
    | undefined;
  /**
   * Id of the ancestor that the view gets its insets from. The ancestor
   * declares the id with its `safeAreaProviderId` prop.
   *
   * @remarks
   * The view gets the insets of that ancestor for its own position. The
   * providers between the view and that ancestor are skipped.
   *
   * When no ancestor has this id, the view gets its default insets and an
   * error is reported in development.
   *
   * @defaultValue On Android the insets of the nearest provider, on iOS the
   * view's own `safeAreaInsets` from UIKit.
   * @platform android, ios
   */
  providerId?: string | undefined;
}
