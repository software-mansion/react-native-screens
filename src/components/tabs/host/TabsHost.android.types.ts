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
  /**
   * Specifies the space in dp above the icon and the active indicator of each
   * tab bar item.
   *
   * @remarks
   * Applies to the whole tab bar. The value must not be negative. A value above
   * the default can make the tab bar taller. A value below the default does not
   * make the tab bar shorter than Material's minimum height.
   *
   * Items that show no label get at least this distance both above and below
   * the icon. With the icon next to the label, items that show their label
   * ignore it.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemPaddingTop?: number | undefined;
  /**
   * Specifies the distance in dp from the label of each tab bar item to the
   * bottom of the item.
   *
   * @remarks
   * Applies to the whole tab bar, and only to items that show their label below
   * the icon. The value must not be negative. It affects the height of the tab
   * bar the same way as
   * {@link TabsHostPropsAndroid.tabBarItemPaddingTop | tabBarItemPaddingTop}.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemPaddingBottom?: number | undefined;
  /**
   * Specifies the distance in dp between the active indicator and the label of
   * each tab bar item while the icon is above the label.
   *
   * @remarks
   * Applies to the whole tab bar. The value must not be negative. It affects the
   * height of the tab bar the same way as
   * {@link TabsHostPropsAndroid.tabBarItemPaddingTop | tabBarItemPaddingTop}.
   *
   * With the icon next to the label, the distance between them is
   * {@link TabsHostPropsAndroid.tabBarItemIconLabelHorizontalSpacing | tabBarItemIconLabelHorizontalSpacing}.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorLabelPadding?: number | undefined;
  /**
   * Specifies the distance in dp between the icon and the label of each tab
   * bar item while the icon is next to the label.
   *
   * @remarks
   * Applies to the whole tab bar, and only while
   * {@link TabsHostPropsAndroid.tabBarItemIconGravity | tabBarItemIconGravity}
   * resolves to `'start'`; the active indicator grows with the distance unless
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth}
   * fixes its width. The value must not be negative.
   *
   * With the icon above the label, the distance between the active indicator and
   * the label is
   * {@link TabsHostPropsAndroid.tabBarItemActiveIndicatorLabelPadding | tabBarItemActiveIndicatorLabelPadding}.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemIconLabelHorizontalSpacing?: number | undefined;
  /**
   * Specifies the maximum number of lines of each tab bar item's label.
   *
   * @remarks
   * Applies to the whole tab bar, in both item layouts. The value must be
   * positive. A longer label is cut at the last line. The Material 3 Expressive
   * style sets no practical limit, so a long label wraps and makes the tab bar
   * taller; `1` keeps every label on one line.
   *
   * @note
   * On API 34 and lower, a label below the icon that is cut at a limit above
   * `1` ends without `...`. This is a limitation of the native tab bar.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemLabelMaxLines?: number | undefined;
}
