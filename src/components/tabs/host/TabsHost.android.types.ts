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
 * - `'auto'` — follows the placement of the icon, as in the Material bottom
 *   navigation style: `'topCenter'` with the icon above the label and
 *   `'center'` with the icon next to it.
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
   * label when the window becomes at least 600dp wide (most phones in
   * landscape, a tablet, an unfolded foldable, a wide multi-window pane) and
   * back above it when it becomes narrower. The width of the tab bar itself does
   * not matter.
   *
   * With `'start'`, the active indicator hugs the icon and the label;
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedHeight | tabBarItemActiveIndicatorExpandedHeight},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedMarginHorizontal | tabBarItemActiveIndicatorExpandedMarginHorizontal},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedPaddingStart | tabBarItemActiveIndicatorExpandedPaddingStart},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedPaddingEnd | tabBarItemActiveIndicatorExpandedPaddingEnd},
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedPaddingTop | tabBarItemActiveIndicatorExpandedPaddingTop}
   * and
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedPaddingBottom | tabBarItemActiveIndicatorExpandedPaddingBottom}
   * size it otherwise.
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorWidth | tabBarItemActiveIndicatorWidth}
   * and
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorHeight | tabBarItemActiveIndicatorHeight}
   * have no effect.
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
   * With `'auto'`, the placement follows
   * {@link TabsHostPropsAndroid.tabBarItemIconGravity | tabBarItemIconGravity},
   * both when it is set and when it is resolved from the window width. A fixed
   * value applies in every window and does not move the icon relative to the
   * label.
   *
   * @tip
   * A fixed value can give a layout that Material does not use. With the icon
   * above the label, `'center'` and `'startCenter'` place items that show their
   * label lower, closer to the bottom of the tab bar, and `'startCenter'` also
   * moves them to the start while items without a label stay centered. With the
   * icon next to the label, `'topCenter'` puts the active indicator at the top
   * edge of the tab bar, with empty space below it.
   *
   * @defaultValue `'auto'`
   * @platform android
   */
  tabBarItemGravity?: TabsHostTabBarItemGravityAndroid | undefined;
}
