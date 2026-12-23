import SplitHost from './SplitHost';
import SplitScreen from './SplitScreen';

export type {
  SplitHostCommandsIOS,
  SplitHostDisplayModeWillChangeEventIOS,
  SplitHostDisplayModeButtonVisibilityIOS,
  SplitHostSplitBehaviorIOS,
  SplitHostPrimaryColumnEdgeIOS,
  SplitHostPrimaryColumnBackgroundStyleIOS,
  SplitHostDisplayModeIOS,
  SplitInterfaceOrientationIOS,
  SplitColorSchemeIOS,
  SplitHostColumnMetricsIOS,
  SplitHostNavigableColumnIOS,
  SplitHostSidebarColumnIOS,
  SplitHostPropsIOS,
} from './SplitHost.ios.types';
export type {
  SplitHostCommands,
  SplitHostPropsBase,
  SplitHostProps,
} from './SplitHost.types';
export type {
  SplitColumnPropsIOS,
  SplitInspectorPropsIOS,
} from './SplitScreen.ios.types';
export type {
  SplitColumnPropsBase,
  SplitColumnProps,
  SplitInspectorPropsBase,
  SplitInspectorProps,
} from './SplitScreen.types';

/**
 * Native split view that shows its content in side-by-side columns.
 *
 * @namespace
 */
export const Split = {
  /**
   * Container that lays out its children as the columns of a native split
   * view.
   *
   * @remarks
   * It takes two or three {@link Split.Column} children, in the order of the
   * columns: the primary and the secondary column, or the primary, the
   * supplementary and the secondary column. It also takes at most one
   * {@link Split.Inspector}.
   *
   * @note
   * This is an implementation detail and may change. Changing the number of
   * columns or inspectors recreates the Split.
   *
   * @platform ios
   * @experimental
   */
  Host: SplitHost,
  /**
   * A column of {@link Split.Host}.
   *
   * @remarks
   * A `Stack.Host` rendered as a direct child of the column is integrated with
   * the column. The stack navigates the column, and the header of the stack is
   * the navigation bar of the column. The host has to be the only child of the
   * column then.
   *
   * The integration does not work when there is a view between the column and
   * the host. Such a column has to opt out with
   * {@link SplitColumnPropsIOS.disablesStackIntegration | ios.disablesStackIntegration}.
   * A stack rendered inside `Tabs`, a sheet or a contained modal is never
   * integrated, so the column does not have to opt out for it.
   *
   * An integrated column and its host take no part in layout, so their
   * `onLayout` and `measure` report an empty frame.
   *
   * @platform ios
   * @experimental
   */
  Column: SplitScreen.Column,
  /**
   * The inspector column of {@link Split.Host}, which shows additional data
   * about the secondary column.
   *
   * @remarks
   * It is shown and hidden with
   * {@link SplitHostPropsIOS.inspectorVisible | ios.inspectorVisible}.
   *
   * @platform ios >= 26
   * @experimental
   */
  Inspector: SplitScreen.Inspector,
};
