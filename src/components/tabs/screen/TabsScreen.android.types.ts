import type { ColorValue, TextStyle } from 'react-native';
import type { TabsScreenIconAndroid } from './TabsScreenIcon.types';

/**
 * Label visibility mode of the tab bar items.
 *
 * @remarks
 * The following values are available:
 * - `'auto'` — the label behaves as in `'labeled'` mode when there are 3
 *   items or less, or as in `'selected'` mode when there are 4 items or more.
 * - `'selected'` — the label is only shown on the selected navigation item.
 * - `'labeled'` — the label is shown on all navigation items.
 * - `'unlabeled'` — the label is hidden for all navigation items.
 *
 * The supported values correspond to the official Material Components
 * documentation.
 *
 * @see {@link https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md#making-navigation-bar-accessible | Material Components documentation}
 */
export type TabBarItemLabelVisibilityMode =
  | 'auto'
  | 'selected'
  | 'labeled'
  | 'unlabeled';

/**
 * Width of the active indicator while the icon is next to the label.
 *
 * @remarks
 * The following values are supported:
 * - `'wrapContent'` — the indicator hugs the icon and the label.
 * - `'matchParent'` — the indicator fills the item up to
 *   {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedMarginHorizontal | tabBarItemActiveIndicatorExpandedMarginHorizontal}
 *   from each edge.
 * - a number — a fixed width in dp, capped at the width `'matchParent'` would
 *   give. It must be positive. The icon and the label can extend past a small
 *   value.
 *
 * The supported values correspond to `expandedWidth` of the Material
 * Components `BottomNavigationView` active indicator.
 *
 * @see {@link https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md | Material Components documentation}
 */
export type TabsScreenTabBarItemActiveIndicatorExpandedWidthAndroid =
  | number
  | 'wrapContent'
  | 'matchParent';

/**
 * Colors of tab bar items in one state.
 */
export interface TabsScreenItemStateAppearanceAndroid {
  /**
   * Specifies the font color used for the title of each tab bar item.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarItemTitleFontColor?: TextStyle['color'] | undefined;
  /**
   * Specifies the icon color for each tab bar item.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarItemIconColor?: ColorValue | undefined;
}

/**
 * Appearance of the tab bar and of its items.
 */
export interface TabsScreenAppearanceAndroid {
  /**
   * Specifies the background color for the entire tab bar.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarBackgroundColor?: ColorValue | undefined;
  /**
   * Specifies the color of each tab bar item's ripple effect.
   *
   * @platform android
   */
  tabBarItemRippleColor?: ColorValue | undefined;
  /**
   * Specifies the label visibility mode.
   *
   * @remarks
   * The label visibility mode defines when the labels of each tab bar item
   * should be displayed.
   *
   * @defaultValue `'auto'`
   * @platform android
   */
  tabBarItemLabelVisibilityMode?: TabBarItemLabelVisibilityMode | undefined;
  /**
   * Defines the colors for all tab bar items which are in their unselected and
   * unfocused state.
   *
   * @remarks
   * The color scheme is determined by the configuration of the currently
   * selected tab.
   *
   * @platform android
   */
  normal?: TabsScreenItemStateAppearanceAndroid | undefined;
  /**
   * Defines the colors for the tab bar item that is currently active.
   *
   * @remarks
   * The color scheme is determined by the configuration of the currently
   * selected tab itself.
   *
   * Maps to Android `state_selected=true`.
   *
   * @platform android
   */
  selected?: TabsScreenItemStateAppearanceAndroid | undefined;
  /**
   * Defines the colors for a tab bar item when it receives focus (used mostly
   * for keyboard navigation).
   *
   * @remarks
   * The color scheme is determined by the configuration of the currently
   * selected tab.
   *
   * Maps to Android `state_focused=true`.
   *
   * @platform android
   */
  focused?: TabsScreenItemStateAppearanceAndroid | undefined;
  /**
   * Specifies the icon size of this tab's item in dp.
   *
   * @remarks
   * Applies to this tab only. The value must be positive.
   *
   * @defaultValue Material's default icon size is used.
   * @platform android
   */
  tabBarItemIconSize?: number | undefined;
  /**
   * Specifies the background color of the active indicator.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarItemActiveIndicatorColor?: ColorValue | undefined;
  /**
   * Specifies if the active indicator should be used.
   *
   * @defaultValue `true`
   * @platform android
   */
  tabBarItemActiveIndicatorEnabled?: boolean | undefined;
  /**
   * Specifies the width of this tab's active indicator in dp.
   *
   * @remarks
   * Applies to this tab only. The value must be positive.
   *
   * Has no effect while the icon is next to the label; see
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth}.
   *
   * @defaultValue It is this tab's icon size plus the default Material padding.
   * @platform android
   */
  tabBarItemActiveIndicatorWidth?: number | undefined;
  /**
   * Specifies the height of this tab's active indicator in dp.
   *
   * @remarks
   * Applies to this tab only. The value must be positive.
   *
   * Has no effect while the icon is next to the label; see
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedHeight | tabBarItemActiveIndicatorExpandedHeight}.
   *
   * @defaultValue It is this tab's icon size plus the default Material padding.
   * @platform android
   */
  tabBarItemActiveIndicatorHeight?: number | undefined;
  /**
   * Specifies the width of this tab's active indicator while the icon is next
   * to the label.
   *
   * @remarks
   * Applies to this tab only, and only while
   * {@link TabsHostPropsAndroid.tabBarItemIconGravity | tabBarItemIconGravity}
   * places the icon next to the label. With the icon above the label, the
   * indicator is sized by `tabBarItemActiveIndicatorWidth` and
   * `tabBarItemActiveIndicatorHeight`.
   *
   * With `'matchParent'` or a fixed width, a tab can keep the width it had while
   * selected, a limitation of the native tab bar.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedWidth?:
    | TabsScreenTabBarItemActiveIndicatorExpandedWidthAndroid
    | undefined;
  /**
   * Specifies the minimum height of this tab's active indicator in dp while
   * the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, and only while the icon is next to the label. The
   * value must be positive. A label taller than this value makes the indicator
   * taller. A tall indicator can make the tab bar taller, even while this tab is
   * not selected.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedHeight?: number | undefined;
  /**
   * Specifies the distance in dp between this tab's active indicator and the
   * start and end edges of the item while the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, and only while the icon is next to the label.
   * The distance pads the item on both sides: it bounds the icon and the label,
   * so it moves where the label wraps, and it limits a `'matchParent'` or fixed
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth}.
   * With `'matchParent'`, `0` lets the indicator reach the item's edges. The
   * margin also applies while the indicator is disabled. The value must not be
   * negative.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedMarginHorizontal?: number | undefined;
  /**
   * Specifies the distance in dp between the start edge of this tab's active
   * indicator and its content while the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, and only while the icon is next to the label. The
   * value must not be negative.
   *
   * Unequal start and end values can shift the content and clip it, a
   * limitation of the native tab bar; use equal values for tabs that can show
   * the icon alone.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedPaddingStart?: number | undefined;
  /**
   * Specifies the distance in dp between the end edge of this tab's active
   * indicator and its content while the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, and only while the icon is next to the label. The
   * value must not be negative. With `'matchParent'` or a fixed
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedWidth | tabBarItemActiveIndicatorExpandedWidth},
   * the space after the label can be larger than this value.
   *
   * See `tabBarItemActiveIndicatorExpandedPaddingStart` for unequal values.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedPaddingEnd?: number | undefined;
  /**
   * Specifies the distance in dp between the top edge of this tab's active
   * indicator and its content while the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, only while the icon is next to the label, and
   * only while the item shows its label. The value must not be negative.
   *
   * Content that is, together with this padding, taller than
   * {@link TabsScreenAppearanceAndroid.tabBarItemActiveIndicatorExpandedHeight | tabBarItemActiveIndicatorExpandedHeight}
   * makes the indicator taller. This can also make the tab bar taller. Use the
   * same values on all tabs; otherwise the height of the tab bar can change with
   * the selected tab.
   *
   * Unequal top and bottom values can shift the content and clip it, a
   * limitation of the native tab bar.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedPaddingTop?: number | undefined;
  /**
   * Specifies the distance in dp between the bottom edge of this tab's active
   * indicator and its content while the icon is next to the label.
   *
   * @remarks
   * Applies to this tab only, only while the icon is next to the label, and
   * only while the item shows its label. The value must not be negative.
   *
   * See `tabBarItemActiveIndicatorExpandedPaddingTop` for how the padding
   * affects the height of the indicator and the tab bar, and for unequal values.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  tabBarItemActiveIndicatorExpandedPaddingBottom?: number | undefined;
  /**
   * Specifies the font family used for the title of each tab bar item.
   *
   * @defaultValue Material's default label font is used.
   * @platform android
   */
  tabBarItemTitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Specifies the font size used for the title of unselected tab bar items.
   *
   * @remarks
   * The size is represented in scale-independent pixels (sp). The size follows
   * the system font scale, like `Text` with `allowFontScaling` enabled; there is
   * no way to opt out.
   *
   * @defaultValue Material's default label size is used.
   * @platform android
   */
  tabBarItemTitleSmallLabelFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Specifies the font size used for the title of selected tab bar item.
   *
   * @remarks
   * The size is represented in scale-independent pixels (sp). The size follows
   * the system font scale, like `Text` with `allowFontScaling` enabled; there is
   * no way to opt out.
   *
   * @defaultValue Material's default label size is used.
   * @platform android
   */
  tabBarItemTitleLargeLabelFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Specifies the font weight used for the title of each tab bar item.
   *
   * @defaultValue Material's default label font is used.
   * @platform android
   */
  tabBarItemTitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Specifies the font style used for the title of each tab bar item.
   *
   * @defaultValue `'normal'`
   * @platform android
   */
  tabBarItemTitleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Specifies the background color of the badge.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarItemBadgeBackgroundColor?: ColorValue | undefined;
  /**
   * Specifies the text color of the badge.
   *
   * @defaultValue A color from the default Material 3 theme is used.
   * @platform android
   */
  tabBarItemBadgeTextColor?: ColorValue | undefined;
}

/**
 * Android-specific props for {@link Tabs.Screen}.
 */
export interface TabsScreenPropsAndroid {
  /**
   * Specifies the standard tab bar appearance.
   *
   * @remarks
   * Allows to customize the appearance depending on the tab bar item state
   * ({@link TabsScreenAppearanceAndroid.normal | normal},
   * {@link TabsScreenAppearanceAndroid.selected | selected},
   * {@link TabsScreenAppearanceAndroid.focused | focused}). The tab bar uses
   * the configuration of the currently selected tab screen, except for the
   * fields that apply to this tab only.
   *
   * @platform android
   */
  standardAppearance?: TabsScreenAppearanceAndroid | undefined;
  /**
   * Specifies the icon for the tab bar item.
   *
   * @remarks
   * The `type` field selects the kind of the icon.
   *
   * If no {@link TabsScreenPropsAndroid.selectedIcon | selectedIcon} is
   * provided, this icon will also be used as the selected state icon.
   *
   * @platform android
   */
  icon?: TabsScreenIconAndroid | undefined;
  /**
   * Specifies the icon for tab bar item when it is selected.
   *
   * @remarks
   * Supports the same values as {@link TabsScreenPropsAndroid.icon | icon}
   * property.
   *
   * @info
   * To use `selectedIcon`, `icon` must also be provided.
   *
   * @defaultValue The {@link TabsScreenPropsAndroid.icon | icon} is used.
   * @example
   * The drawable is shown tinted while unselected and in its own colors while
   * selected:
   * ```tsx
   * <Tabs.Screen
   *   screenKey="favorites"
   *   title="Favorites"
   *   android={{
   *     icon: { type: 'drawableResource', name: 'ic_star' },
   *     selectedIcon: {
   *       type: 'drawableResource',
   *       name: 'ic_star',
   *       tinting: 'original',
   *     },
   *   }}>
   *   <FavoritesScreen />
   * </Tabs.Screen>
   * ```
   * @platform android
   */
  selectedIcon?: TabsScreenIconAndroid | undefined;
}
