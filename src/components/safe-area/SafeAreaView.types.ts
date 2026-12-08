// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeArea.types.ts
import { ViewProps } from 'react-native';

/**
 * Edge of a view. `start` and `end` follow the layout direction of the view.
 */
export type SafeAreaViewEdge = 'top' | 'bottom' | 'start' | 'end';

/**
 * How a {@link SafeAreaView} combines the inset of an edge with the view's own
 * padding or margin on that edge.
 *
 * @remarks
 * The following values are supported:
 * - `'off'` — the edge is not inset.
 * - `'additive'` — the inset is added to the own value.
 * - `'maximum'` — the larger of the inset and the own value is used.
 */
export type SafeAreaViewEdgeMode = 'off' | 'additive' | 'maximum';

/**
 * Kind of insets a {@link SafeAreaView} takes into account on Android.
 *
 * @remarks
 * The following values are supported:
 * - `'all'` — both kinds below; for each edge, the larger inset is used.
 * - `'system'` — the insets defined by the system, such as the system bars or
 *   the display cutout.
 * - `'interface'` — the insets of the native containers' own interface.
 */
export type SafeAreaViewInsetType = 'all' | 'system' | 'interface';

/**
 * How a {@link SafeAreaView} applies the insets.
 *
 * @remarks
 * The following values are supported:
 * - `'padding'` — the insets are added to the view's own padding, so the view
 *   keeps its frame and paints its background under the bars.
 * - `'margin'` — the insets are added to the view's own margin, so the view
 *   is displaced and shrinks instead.
 */
export type SafeAreaViewMode = 'padding' | 'margin';

/**
 * Props for {@link SafeAreaView}.
 *
 * @experimental
 */
export interface SafeAreaViewProps extends ViewProps {
  /**
   * Edges of the view that are inset by the safe area, and how the inset of
   * each is combined with the view's own padding or margin, see
   * {@link SafeAreaViewProps.mode | mode}.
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
   * How the insets are applied, as padding or as margin.
   *
   * @defaultValue `'padding'`
   * @platform android, ios
   */
  mode?: SafeAreaViewMode | undefined;
  /**
   * Kind of insets the view takes into account.
   *
   * @defaultValue `'all'`
   * @platform android
   */
  insetType?: SafeAreaViewInsetType | undefined;
}
