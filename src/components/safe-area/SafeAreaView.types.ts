// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeArea.types.ts
import { ViewProps } from 'react-native';

/**
 * How a {@link SafeAreaView} combines the inset of an edge with the view's own
 * padding on that edge.
 *
 * @remarks
 * The following values are supported:
 * - `'none'` — the edge is not inset.
 * - `'additive'` — the inset is added to the own value.
 * - `'maximum'` — the larger of the inset and the own value is used.
 *
 * @experimental
 */
export type SafeAreaViewEdgeMode = 'none' | 'additive' | 'maximum';

/**
 * Edges of a {@link SafeAreaView} that are inset by the safe area.
 *
 * @remarks
 * An edge that is not listed is `'none'`. `start` and `end` follow the layout
 * direction of the view.
 *
 * @experimental
 */
export type SafeAreaViewEdges = {
  /**
   * Mode of the top edge.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  top?: SafeAreaViewEdgeMode | undefined;
  /**
   * Mode of the bottom edge.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  bottom?: SafeAreaViewEdgeMode | undefined;
  /**
   * Mode of the start edge.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  start?: SafeAreaViewEdgeMode | undefined;
  /**
   * Mode of the end edge.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  end?: SafeAreaViewEdgeMode | undefined;
};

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
   * On an edge that has an inset, an own value that is not a number (a
   * percentage, `'auto'`) counts as 0, because it is resolved only during
   * layout and cannot be combined with the inset before that.
   *
   * @defaultValue No edge is inset.
   * @platform android, ios
   */
  edges?: SafeAreaViewEdges | undefined;
}
