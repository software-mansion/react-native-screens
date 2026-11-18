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
  /**
   * Specifies the distance in dp from the top of each tab bar item to its
   * icon and active indicator.
   *
   * @remarks
   * Applies to the whole tab bar. Under the Material 3 Expressive style the
   * items fill the tab bar's minimum height exactly, so Material makes the tab
   * bar taller for a value above the default, and the screens' content inset
   * follows.
   *
   * With the icon next to the label, Material applies this distance above and
   * below the icon of the items that show no label only; the items that show
   * their label are laid out without it.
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
   * Applies to the whole tab bar, and only while the icon is above the label.
   * As with
   * {@link TabsHostPropsAndroid.tabBarItemPaddingTop | tabBarItemPaddingTop},
   * Material makes the tab bar taller for a value above the default, and the
   * screens' content inset follows.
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
   * Applies to the whole tab bar. As with
   * {@link TabsHostPropsAndroid.tabBarItemPaddingTop | tabBarItemPaddingTop},
   * Material makes the tab bar taller for a value above the default, and the
   * screens' content inset follows. With the icon next to the label, the
   * distance between them is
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
   * fixes its width. With
   * the icon above the label, the distance between the active indicator and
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
   * Applies to the whole tab bar, in both item layouts. A longer label is cut
   * at the last line. The Material 3 Expressive style sets no practical limit,
   * so a long label wraps and makes the tab bar taller; `1` keeps every label
   * on one line.
   *
   * @note
   * On API 34 and lower, Material shows the labels below the icon without an
   * ellipsis, so a cut label ends without `...`; the labels next to the icon
   * keep it. On API 35 and higher every cut label ends with `...`.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemLabelMaxLines?: number | undefined;
}
