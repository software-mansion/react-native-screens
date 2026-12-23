// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/SafeArea.types.ts
import { ViewProps } from 'react-native';

/**
 * Edge of a view.
 */
export type LegacySafeAreaViewEdge = 'top' | 'right' | 'bottom' | 'left';

/**
 * Kind of insets a {@link LegacySafeAreaView} takes into account on Android.
 *
 * @remarks
 * The following values are supported:
 * - `'all'` — both kinds below; for each edge, the larger inset is used.
 * - `'system'` — the insets defined by the system, such as the system bars or
 *   the display cutout.
 * - `'interface'` — the insets of the native containers' own interface.
 */
export type LegacySafeAreaViewInsetType = 'all' | 'system' | 'interface';

/**
 * Props for {@link LegacySafeAreaView}.
 *
 * @experimental
 */
export interface LegacySafeAreaViewProps extends ViewProps {
  /**
   * Edges of the view that are inset by the safe area.
   *
   * @remarks
   * For each edge set to `true`, the inset of that edge is added to the
   * view's own margin. The other edges are not inset.
   *
   * @defaultValue No edge is inset.
   * @platform android, ios
   */
  edges?:
    | Readonly<Partial<Record<LegacySafeAreaViewEdge, boolean>>>
    | undefined;
  /**
   * Kind of insets the view takes into account.
   *
   * @defaultValue `'all'`
   * @platform android
   */
  insetType?: LegacySafeAreaViewInsetType | undefined;
}
