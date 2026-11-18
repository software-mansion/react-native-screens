/**
 * Placement of the icon in a tab bar item.
 *
 * @remarks
 * The following values are supported:
 * - `'auto'` — the value of the Material bottom navigation style, which lays
 *   the icon out above the label and, in windows at least 600dp wide, next to
 *   it.
 * - `'top'` — the icon is laid out above the label.
 * - `'start'` — the icon is laid out at the start of the label and the active
 *   indicator hugs both.
 *
 * The supported values correspond to `itemIconGravity` of the Material
 * Components `BottomNavigationView`.
 *
 * @see {@link https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md | Material Components documentation}
 */
export type TabsHostTabBarItemIconGravityAndroid = 'auto' | 'top' | 'start';

/**
 * Placement of the icon and label block inside a tab bar item.
 *
 * @remarks
 * The following values are supported:
 * - `'auto'` — the value of the Material bottom navigation style for the
 *   window width: `'topCenter'` below 600dp and `'center'` from 600dp,
 *   regardless of `tabBarItemIconGravity`.
 * - `'topCenter'` — the block is centered horizontally and placed at the top
 *   of the item.
 * - `'center'` — the block is centered in the item.
 * - `'startCenter'` — the block is centered vertically and placed at the start
 *   of the item.
 *
 * The supported values correspond to `itemGravity` of the Material Components
 * `BottomNavigationView`.
 *
 * @see {@link https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md | Material Components documentation}
 */
export type TabsHostTabBarItemGravityAndroid =
  | 'auto'
  | 'topCenter'
  | 'center'
  | 'startCenter';

/**
 * Android-specific props for {@link Tabs.Host}.
 */
export interface TabsHostPropsAndroid {
  /**
   * Determines whether `BottomNavigationView` applies the inset for IME (i.e.
   * keyboard).
   *
   * @remarks
   * This prop should be used with `android:windowSoftInputMode="adjustResize"`.
   *
   * Changing this prop while the keyboard is open will not take effect
   * immediately. The new value will be applied the next time the keyboard is
   * opened.
   *
   * @defaultValue `false`
   * @platform android >= 30
   */
  tabBarRespectsIMEInsets?: boolean | undefined;
  /**
   * Specifies where the icon of each tab bar item is placed relative to its
   * label.
   *
   * @remarks
   * With `'auto'`, the layout follows the Material bottom navigation style and
   * is re-resolved on every configuration change: the icon moves next to the
   * label when the window becomes at least 600dp wide (a phone in landscape,
   * a tablet, an unfolded foldable, a wide multi-window pane) and back above
   * it when it becomes narrower.
   *
   * With `'start'`, the active indicator hugs the icon and the label;
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedHeight | tabBarItemActiveIndicatorExpandedHeight}
   * and
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedMarginHorizontal | tabBarItemActiveIndicatorExpandedMarginHorizontal}
   * size it otherwise.
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorWidth | tabBarItemActiveIndicatorWidth}
   * and
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorHeight | tabBarItemActiveIndicatorHeight}
   * have no effect.
   *
   * @tip
   * Pair a fixed value with
   * {@link TabsHostPropsAndroid.tabBarItemGravity | tabBarItemGravity}:
   * `'top'` with `'topCenter'` and `'start'` with `'center'`, as the Material
   * style does.
   *
   * @defaultValue `'auto'`
   * @platform android
   */
  tabBarItemIconGravity?: TabsHostTabBarItemIconGravityAndroid | undefined;
  /**
   * Specifies where the icon and label block of each tab bar item is placed
   * inside the item.
   *
   * @remarks
   * With `'auto'`, the placement follows the Material bottom navigation style
   * and is re-resolved on every configuration change: the block moves to the
   * center when the window becomes at least 600dp wide and back to the top
   * when it becomes narrower, whatever
   * {@link TabsHostPropsAndroid.tabBarItemIconGravity | tabBarItemIconGravity}
   * is.
   *
   * @tip
   * Pair a fixed value with
   * {@link TabsHostPropsAndroid.tabBarItemIconGravity | tabBarItemIconGravity}:
   * `'topCenter'` with `'top'` and `'center'` with `'start'`, as the Material
   * style does.
   *
   * @defaultValue `'auto'`
   * @platform android
   */
  tabBarItemGravity?: TabsHostTabBarItemGravityAndroid | undefined;
}
