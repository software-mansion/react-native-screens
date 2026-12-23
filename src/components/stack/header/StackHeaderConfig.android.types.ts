import type { ColorValue, TextStyle } from 'react-native';
import type { PlatformIconAndroid } from '../../shared/types';
import type {
  StackHeaderConfigElementFactory,
  StackHeaderConfigMenuSelectionHandler,
  StackHeaderConfigPressHandler,
} from './StackHeaderConfig.types';

/**
 * Icon of a toolbar menu element, the back button or the overflow menu button
 * of a Stack header on Android.
 *
 * @remarks
 * Accepts any {@link PlatformIconAndroid} value.
 */
export type StackPlatformIconAndroid = PlatformIconAndroid;

/**
 * Type of the Material 3 app bar used as the header.
 *
 * @remarks
 * The following values are available:
 * - `'small'` — small app bar with fixed title,
 * - `'medium'` — medium app bar with collapsing title,
 * - `'large'` — large app bar with collapsing title.
 */
export type StackHeaderConfigTypeAndroid = 'small' | 'medium' | 'large';

/**
 * How the header is laid out relative to the content of the screen.
 *
 * @remarks
 * The following values are available:
 * - `'inline'` — the content starts below the header,
 * - `'overlay'` — the content is rendered behind the header.
 */
export type StackHeaderConfigLayoutModeAndroid = 'inline' | 'overlay';

/**
 * Horizontal alignment of the title and the subtitle of a `'medium'` or
 * `'large'` header.
 *
 * @remarks
 * The following values are supported:
 * - `'start'` — the start edge: left in left-to-right layouts, right in
 *   right-to-left layouts.
 * - `'center'`
 * - `'end'` — the end edge: right in left-to-right layouts, left in
 *   right-to-left layouts.
 */
export type StackHeaderConfigTitleHorizontalGravityAndroid =
  | 'start'
  | 'center'
  | 'end';

/**
 * Vertical alignment of the title and the subtitle of a `'medium'` or
 * `'large'` header.
 */
export type StackHeaderConfigTitleVerticalGravityAndroid =
  | 'top'
  | 'center'
  | 'bottom';

/**
 * Anchor used to resolve the horizontal gravity of the collapsed title.
 *
 * @remarks
 * The following values are available:
 * - `'availableSpace'` — gravity is computed over the space left after the
 *   navigation icon, menu and subviews are laid out,
 * - `'entireSpace'` — gravity is computed over the whole app bar, so a
 *   centered title is centered relative to the app bar and pushed aside only
 *   if it would overlap another view.
 */
export type StackHeaderConfigCollapsedTitleGravityModeAndroid =
  | 'entireSpace'
  | 'availableSpace';

/**
 * Behavior of the background subview when the app bar collapses.
 *
 * @remarks
 * The following values are available:
 * - `'none'` — the subview scrolls away with the app bar,
 * - `'parallax'` — the subview scrolls at a slower rate, creating a parallax
 *   effect.
 */
export type StackHeaderConfigBackgroundSubviewCollapseModeAndroid =
  | 'none'
  | 'parallax';

/**
 * Custom view placed in a slot of the toolbar.
 */
export interface StackHeaderConfigToolbarSubviewAndroid {
  /**
   * Render callback for the React element placed in this toolbar slot.
   *
   * @remarks
   * The subview is sized by React Native's layout engine but positioned by the
   * platform native layout. Each subview is placed independently — subviews do
   * not participate in a shared flex layout and cannot influence each other's
   * sizing.
   *
   * @warning
   * Intrinsic sizing and explicit dimensions work as expected. Avoid
   * parent-relative sizing (e.g. `flex: 1`) on the root element — it will
   * produce incorrect dimensions. Flex layout within a root that has a known
   * size works as expected.
   *
   * @platform android
   */
  render: StackHeaderConfigElementFactory;
}

/**
 * Custom view rendered as the header background.
 */
export interface StackHeaderConfigBackgroundSubviewAndroid {
  /**
   * Controls how the background subview behaves when the app bar collapses.
   *
   * @note
   * This is an implementation detail and may change. `pin` is not currently
   * supported because the background subview is stretched to match the entire
   * `AppBarLayout`, which causes pinned content to move immediately rather than
   * staying fixed. Support for `pin` collapse mode might be added in the
   * future.
   *
   * @defaultValue `'none'`
   * @platform android
   */
  collapseMode?:
    | StackHeaderConfigBackgroundSubviewCollapseModeAndroid
    | undefined;
  /**
   * Render callback for the React element used as the header background.
   *
   * @remarks
   * The subview is stretched to match the header (`AppBarLayout`) dimensions,
   * so parent-relative sizing (e.g. `flex: 1`) works correctly.
   *
   * @platform android
   */
  render: StackHeaderConfigElementFactory;
}

/**
 * Controls when a menu element is displayed as a button in the Toolbar.
 *
 * @remarks
 * The following values are available:
 * - `'always'` — always displays the element as a button in the Toolbar,
 * - `'alwaysWithText'` — always displays the element as a button in the
 *   Toolbar, forcing the text label to be visible even if an icon is
 *   provided,
 * - `'ifRoom'` — displays the element as a button in the Toolbar only if the
 *   system determines there is sufficient space,
 * - `'ifRoomWithText'` — displays the element as a button in the Toolbar if
 *   the system determines there is sufficient space, forcing the text label
 *   to be visible even if an icon is provided,
 * - `'never'` — never displays the element as a button in the Toolbar; it
 *   will be placed in the overflow menu instead.
 *
 * @see {@link https://developer.android.com/reference/android/view/MenuItem#setShowAsAction(int) | MenuItem.setShowAsAction}
 */
export type StackHeaderConfigToolbarMenuItemShowAsActionAndroid =
  | 'always'
  | 'alwaysWithText'
  | 'ifRoom'
  | 'ifRoomWithText'
  | 'never';

/**
 * Fields shared by the items and the submenus of the toolbar menu.
 */
export interface StackHeaderConfigToolbarMenuElementBaseAndroid {
  /**
   * Unique identifier of the menu element.
   *
   * @platform android
   */
  id: string;
  /**
   * Title of the menu element.
   *
   * @platform android
   */
  title?: string | undefined;
  /**
   * Shorter title used for the menu element when it is displayed as a button in
   * the Toolbar.
   *
   * @remarks
   * When the element is shown in the Toolbar with a text label, this condensed
   * title is used instead of `title`. The full `title` is still used everywhere
   * else (the overflow menu and submenus).
   *
   * @platform android
   */
  titleCondensed?: string | undefined;
  /**
   * Tooltip shown on long-press (or pointer hover) of the menu element when it
   * is displayed as a button in the Toolbar.
   *
   * @remarks
   * Applies only to elements shown as a button in the Toolbar; it has no effect
   * on elements placed in the overflow menu.
   *
   * @platform android
   */
  tooltipText?: string | undefined;
  /**
   * Sets the accessibility label (content description) for the menu element.
   *
   * @info
   * Due to native platform limitations, it's not possible to provide `testID`
   * for menu items inside overflow menu/submenus. If possible, use
   * `accessibilityLabel` instead.
   *
   * @defaultValue Android uses the `title` for the accessibility label when the
   * item is placed in the toolbar. There is no default accessibility label for
   * items inside overflow menu/submenus.
   * @platform android
   */
  accessibilityLabel?: string | undefined;
  /**
   * Specifies if the menu element should be visible.
   *
   * @defaultValue `true`
   * @platform android
   */
  isVisible?: boolean | undefined;
  /**
   * Specifies if the menu element should be enabled.
   *
   * @defaultValue `true`
   * @platform android
   */
  isEnabled?: boolean | undefined;
  /**
   * Specifies whether the element should be displayed as a button in the
   * Toolbar.
   *
   * @remarks
   * This prop only affects top-level menu elements. Items inside submenus are
   * always displayed in the popup and ignore this setting.
   *
   * @info
   * Due to native limitations, the width limit for the `'ifRoom'` and
   * `'ifRoomWithText'` options is determined during the initial render and will
   * not adapt to subsequent layout or orientation changes.
   *
   * @defaultValue `'never'`
   * @platform android
   */
  showAsAction?:
    | StackHeaderConfigToolbarMenuItemShowAsActionAndroid
    | undefined;
  /**
   * Specifies the icon for the menu element.
   *
   * @remarks
   * The icon will be visible only if the menu element is shown in the Toolbar.
   *
   * An icon set via the
   * {@link StackHeaderConfigCommandsAndroid.updateToolbarMenuElements | updateToolbarMenuElements}
   * view command takes precedence over this one until the next
   * {@link StackHeaderConfigPropsAndroid.toolbarMenu | toolbarMenu} change.
   *
   * @platform android
   */
  icon?: StackPlatformIconAndroid | undefined;
  /**
   * Specifies the tint color to apply to the menu element icon.
   *
   * @platform android
   */
  iconTintColorNormal?: ColorValue | undefined;
  /**
   * Specifies the tint color to apply to the menu element icon when it is
   * pressed.
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide `iconTintColorNormal`. Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  iconTintColorPressed?: ColorValue | undefined;
  /**
   * Specifies the tint color to apply to the menu element icon when it is
   * focused (e.g. by keyboard navigation).
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide `iconTintColorNormal`. Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  iconTintColorFocused?: ColorValue | undefined;
  /**
   * Specifies the tint color to apply to the menu element icon when it is
   * disabled.
   *
   * @info
   * Due to native platform limitations, if you set this prop, you should also
   * provide `iconTintColorNormal`. Otherwise, the icon will become transparent
   * when the item is not disabled.
   *
   * @platform android
   */
  iconTintColorDisabled?: ColorValue | undefined;
}

/**
 * How a menu item behaves when clicked.
 *
 * @remarks
 * The following values are available:
 * - `'action'` — the item fires
 *   {@link StackHeaderConfigToolbarMenuItemAndroid.onPress | onPress} without
 *   any toggle state,
 * - `'toggle'` — the item is checkable; requires
 *   {@link StackHeaderConfigToolbarMenuItemAndroid.groupID | groupID},
 * - `'automatic'` — the item becomes checkable if it has a `groupID`, otherwise
 *   it behaves as an action.
 */
export type StackHeaderConfigToolbarMenuItemTypeAndroid =
  | 'action'
  | 'toggle'
  | 'automatic';

/**
 * Item of the toolbar menu.
 *
 * @remarks
 * Depending on its
 * {@link StackHeaderConfigToolbarMenuItemAndroid.itemType | itemType} and
 * {@link StackHeaderConfigToolbarMenuItemAndroid.groupID | groupID}, the item
 * calls {@link StackHeaderConfigToolbarMenuItemAndroid.onPress | onPress} or
 * toggles its checked state.
 */
export interface StackHeaderConfigToolbarMenuItemAndroid
  extends StackHeaderConfigToolbarMenuElementBaseAndroid {
  /**
   * Marks this object as a menu item.
   *
   * @platform android
   */
  type: 'menuItem';
  /**
   * Assigns this item to a group.
   *
   * @remarks
   * Groups enable selection behavior (single-selection / radio, or
   * multi-toggle). A group is scoped to the menu level it is defined in —
   * groups cannot span submenus.
   *
   * Required when `itemType` is `'toggle'`. Cannot be set when `itemType` is
   * `'action'`.
   *
   * @platform android
   */
  groupID?: string | undefined;
  /**
   * Controls how the item behaves when clicked.
   *
   * @note
   * If `'toggle'` menu item is shown in the toolbar by setting
   * {@link StackHeaderConfigToolbarMenuElementBaseAndroid.showAsAction | showAsAction}
   * prop to value other than `'never'`, there is no visual indication of the
   * item toggle state.
   *
   * @defaultValue `'automatic'`
   * @platform android
   */
  itemType?: StackHeaderConfigToolbarMenuItemTypeAndroid | undefined;
  /**
   * Initial checked state for toggle items.
   *
   * @remarks
   * Only meaningful when effective `itemType` is `'toggle'`.
   *
   * The initial state does not trigger
   * {@link StackHeaderConfigToolbarMenuGroupAndroid.onSelectionChange | onSelectionChange}
   * on the group at mount time.
   *
   * A {@link StackHeaderConfigPropsAndroid.toolbarMenu | toolbarMenu} prop
   * change restores the selection to this value. Neither that restore nor a
   * native header rebuild triggers `onSelectionChange`.
   *
   * @defaultValue `false`
   * @platform android
   */
  defaultToggled?: boolean | undefined;
  /**
   * Callback invoked when the menu item is pressed.
   *
   * @remarks
   * Not called for items that behave as toggles (items with a `groupID` or
   * `itemType: 'toggle'`). For those items, use
   * {@link StackHeaderConfigToolbarMenuGroupAndroid.onSelectionChange | onSelectionChange}
   * on the group instead.
   *
   * @platform android
   */
  onPress?: StackHeaderConfigPressHandler | undefined;
}

/**
 * Group of toolbar menu items that share a selection behavior.
 *
 * @remarks
 * An item joins a group through its
 * {@link StackHeaderConfigToolbarMenuItemAndroid.groupID | groupID}.
 */
export interface StackHeaderConfigToolbarMenuGroupAndroid {
  /**
   * Unique identifier of the group.
   *
   * @remarks
   * Groups enable selection behavior (single-selection / radio, or
   * multi-toggle). A group is scoped to the menu level it is defined in —
   * groups cannot span submenus.
   *
   * Group identifier must be unique across the entire menu tree.
   *
   * @platform android
   */
  groupID: string;
  /**
   * Determines the type of selection in the group.
   *
   * @remarks
   * When `true`, only one item in the group can be selected at a time (radio
   * behavior). When `false`, items toggle independently (checkbox behavior).
   *
   * @defaultValue `false`
   * @platform android
   */
  usesSingleSelection?: boolean | undefined;
  /**
   * Callback invoked when the selection within the group changes.
   *
   * @remarks
   * Receives the list of currently selected item IDs.
   *
   * @platform android
   */
  onSelectionChange?: StackHeaderConfigMenuSelectionHandler | undefined;
}

/**
 * Elements and groups of one level of the toolbar menu.
 *
 * @remarks
 * The top level is set with
 * {@link StackHeaderConfigPropsAndroid.toolbarMenu | toolbarMenu}; each
 * {@link StackHeaderConfigToolbarMenuAndroid | submenu} holds the next level.
 */
export interface StackHeaderConfigToolbarMenuBaseAndroid {
  /**
   * Group definitions for items in this menu level.
   *
   * @remarks
   * Groups enable selection behavior (single or multi-toggle) for items that
   * share the same
   * {@link StackHeaderConfigToolbarMenuItemAndroid.groupID | groupID}. A group
   * is scoped to the menu level it is defined in — groups cannot span submenus.
   *
   * @platform android
   */
  groups?: StackHeaderConfigToolbarMenuGroupAndroid[] | undefined;
  /**
   * Menu elements displayed in the toolbar menu.
   *
   * @platform android
   */
  children?: StackHeaderConfigToolbarMenuElementAndroid[] | undefined;
}

/**
 * Submenu of the toolbar menu.
 *
 * @remarks
 * Pressing a submenu opens a popup with its own elements.
 */
export interface StackHeaderConfigToolbarMenuAndroid
  extends StackHeaderConfigToolbarMenuElementBaseAndroid,
    StackHeaderConfigToolbarMenuBaseAndroid {
  /**
   * Marks this object as a submenu.
   *
   * @info
   * Android's `SubMenu` interface claims that nesting submenus isn't supported
   * but Material's implementation handles it correctly.
   *
   * @platform android
   */
  type: 'menu';
  /**
   * Header title displayed at the top of the submenu popup.
   *
   * @remarks
   * This is distinct from
   * {@link StackHeaderConfigToolbarMenuElementBaseAndroid.title | title}, which
   * controls the label shown in the parent menu's item row.
   *
   * @defaultValue The header falls back to `title`; when both are unset, the
   * popup shows no header.
   * @see {@link https://developer.android.com/reference/android/view/SubMenu#setHeaderTitle(java.lang.CharSequence) | SubMenu.setHeaderTitle}
   * @platform android
   */
  menuTitle?: string | undefined;
}

/**
 * Element of the toolbar menu.
 *
 * @remarks
 * An element is either a
 * {@link StackHeaderConfigToolbarMenuItemAndroid | menu item} or a
 * {@link StackHeaderConfigToolbarMenuAndroid | submenu}, told apart by its
 * `type`.
 */
export type StackHeaderConfigToolbarMenuElementAndroid =
  | StackHeaderConfigToolbarMenuItemAndroid
  | StackHeaderConfigToolbarMenuAndroid;

/**
 * Options for updating a toolbar menu element at runtime.
 *
 * @remarks
 * Accepts the fields of {@link StackHeaderConfigToolbarMenuElementBaseAndroid}
 * except {@link StackHeaderConfigToolbarMenuElementBaseAndroid.id | id}.
 */
export interface StackHeaderConfigToolbarMenuElementOptionsAndroid
  extends Partial<Omit<StackHeaderConfigToolbarMenuElementBaseAndroid, 'id'>> {
  /**
   * Sets the checked state of the menu item.
   *
   * @remarks
   * In single-selection groups, setting `isToggled: true` automatically
   * unchecks other group members.
   *
   * @platform android
   */
  isToggled?: boolean | undefined;
  /**
   * Sets the header title of a submenu popup.
   *
   * @remarks
   * Only applies to `type: 'menu'` elements. Ignored if the target is a regular
   * menu item. Setting it to `undefined` drops the
   * {@link StackHeaderConfigToolbarMenuAndroid.menuTitle | menuTitle} prop as
   * well, leaving the header to fall back to
   * {@link StackHeaderConfigToolbarMenuElementBaseAndroid.title | title}.
   *
   * @platform android
   */
  menuTitle?: string | undefined;
}

/**
 * Update of one toolbar menu element, passed to
 * {@link StackHeaderConfigCommandsAndroid.updateToolbarMenuElements | updateToolbarMenuElements}.
 */
export interface StackHeaderConfigToolbarMenuElementUpdateAndroid {
  /**
   * The ID of the menu element to update.
   *
   * @platform android
   */
  id: string;
  /**
   * Options to apply to the menu element.
   *
   * @platform android
   */
  options: StackHeaderConfigToolbarMenuElementOptionsAndroid;
}

/**
 * Android-specific commands of {@link Stack.HeaderConfig}, available through
 * {@link StackHeaderConfigCommands.android}.
 */
export interface StackHeaderConfigCommandsAndroid {
  /**
   * Applies one or more updates to the toolbar menu in a single batch.
   *
   * @remarks
   * Accepts a single update or an array of them; each targets a menu element
   * by {@link StackHeaderConfigToolbarMenuElementUpdateAndroid.id | id} and
   * applies its
   * {@link StackHeaderConfigToolbarMenuElementUpdateAndroid.options | options}.
   * The call is queued and applied as one atomic batch:
   * - if any update carries an
   *   {@link StackHeaderConfigToolbarMenuElementBaseAndroid.icon | icon} that
   *   loads asynchronously, the whole batch waits for every icon before
   *   applying (updates are never applied partially);
   * - updates apply in array order, so an `id` may repeat and later values
   *   win field by field;
   * - once applied, each affected group emits at most one, coalesced
   *   {@link StackHeaderConfigToolbarMenuGroupAndroid.onSelectionChange | onSelectionChange}
   *   call.
   *
   * Batches run in call order on a serial FIFO queue, so a later call is never
   * overtaken by an earlier one whose icon happened to load late.
   *
   * Updates persist for the lifetime of the current
   * {@link StackHeaderConfigPropsAndroid.toolbarMenu | toolbarMenu}
   * configuration: they survive every native header rebuild — an effective
   * color scheme change, a header
   * {@link StackHeaderConfigPropsAndroid.type | type},
   * {@link StackHeaderConfigPropsAndroid.expandedTitleMaxLines | expandedTitleMaxLines}
   * or
   * {@link StackHeaderConfigPropsAndroid.collapsedTitleGravityMode | collapsedTitleGravityMode}
   * change, hiding and re-showing the header, reattaching the screen (e.g.
   * switching tabs) — and unrelated re-renders. Updates sent while the header
   * is hidden are recorded — and emit their selection events — as usual, and
   * take effect when the header is next shown. Only a `toolbarMenu` prop change
   * resets them, dropping the batches still queued as well (see its docs). An
   * update whose `id` is not in the current menu is ignored. An `icon` set via
   * this command takes precedence over the icon declared in `toolbarMenu` until
   * the next `toolbarMenu` change.
   *
   * @param updates - A single update object or an array of updates.
   * @platform android
   */
  updateToolbarMenuElements: (
    updates:
      | StackHeaderConfigToolbarMenuElementUpdateAndroid
      | StackHeaderConfigToolbarMenuElementUpdateAndroid[],
  ) => void;
}

/**
 * Android-specific props for {@link Stack.HeaderConfig}.
 */
export interface StackHeaderConfigPropsAndroid {
  /**
   * Specifies the type of the Material 3 app bar.
   *
   * @remarks
   * M3 Expressive headers aren't currently supported (there is no stable
   * `MDC-Android` version yet).
   *
   * @note
   * This is an implementation detail and may change. Changing this prop at
   * runtime rebuilds the header. Toolbar menu state survives the rebuild — see
   * {@link StackHeaderConfigCommandsAndroid.updateToolbarMenuElements | updateToolbarMenuElements}.
   *
   * @defaultValue `'small'`
   * @see {@link https://m3.material.io/components/app-bars/overview | Material Design 3: App bars}
   * @platform android
   */
  type?: StackHeaderConfigTypeAndroid | undefined;
  /**
   * Specifies how the header is laid out relative to the content of the
   * screen.
   *
   * @remarks
   * - The header background color is not affected by this prop.
   * - `'overlay'` is not supported when header scrolling is enabled.
   *
   * @defaultValue `'inline'`
   * @platform android
   */
  layoutMode?: StackHeaderConfigLayoutModeAndroid | undefined;
  /**
   * Custom view rendered behind the header content.
   *
   * @platform android
   */
  backgroundSubview?: StackHeaderConfigBackgroundSubviewAndroid | undefined;
  /**
   * Custom view placed in the leading (start) slot of the toolbar.
   *
   * @platform android
   */
  leadingSubview?: StackHeaderConfigToolbarSubviewAndroid | undefined;
  /**
   * Custom view placed in the center slot of the toolbar.
   *
   * @platform android
   */
  centerSubview?: StackHeaderConfigToolbarSubviewAndroid | undefined;
  /**
   * Custom view placed in the trailing (end) slot of the toolbar.
   *
   * @platform android
   */
  trailingSubview?: StackHeaderConfigToolbarSubviewAndroid | undefined;
  /**
   * Specifies whether the toolbar clips the leading, center and trailing
   * subviews to their own bounds.
   *
   * @remarks
   * When `false`, the content of a subview can be drawn outside of it, for
   * example a badge placed past the corner of a button. The content is still
   * limited to the toolbar: the row that holds the back button and the toolbar
   * menu. On `'medium'` and `'large'` headers this row does not include the
   * expanded title area. On large screens, the toolbar's side padding clips
   * the content even when this prop is `false`.
   *
   * @note
   * Changing this prop at runtime rebuilds the header.
   *
   * @defaultValue `true`
   * @platform android
   */
  toolbarClipsSubviews?: boolean | undefined;
  /**
   * Tint color applied to the back button icon in its normal state.
   *
   * @defaultValue No tint is applied: the native back arrow and
   * `'drawableResource'` icons keep their own tint, `'imageSource'` icons are
   * drawn as is.
   * @platform android
   */
  backButtonIconTintColorNormal?: ColorValue | undefined;
  /**
   * Tint color applied to the back button icon when it is pressed.
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide
   * {@link StackHeaderConfigPropsAndroid.backButtonIconTintColorNormal | backButtonIconTintColorNormal}.
   * Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  backButtonIconTintColorPressed?: ColorValue | undefined;
  /**
   * Tint color applied to the back button icon when it is focused (e.g. by
   * keyboard navigation).
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide
   * {@link StackHeaderConfigPropsAndroid.backButtonIconTintColorNormal | backButtonIconTintColorNormal}.
   * Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  backButtonIconTintColorFocused?: ColorValue | undefined;
  /**
   * Custom icon for the back button.
   *
   * @defaultValue The native back arrow (`homeAsUpIndicator`) is used.
   * @platform android
   */
  backButtonIcon?: StackPlatformIconAndroid | undefined;
  /**
   * Custom icon for the overflow menu button (the three-dots button that opens
   * the toolbar menu's overflow popup).
   *
   * @defaultValue The Material 3 Expressive default overflow icon is used.
   * @platform android
   */
  overflowIcon?: StackPlatformIconAndroid | undefined;
  /**
   * Tint color applied to the overflow menu icon in its normal state.
   *
   * @defaultValue No tint is applied: the default overflow icon and
   * `'drawableResource'` icons keep their own tint, `'imageSource'` icons are
   * drawn as is.
   * @platform android
   */
  overflowIconTintColorNormal?: ColorValue | undefined;
  /**
   * Tint color applied to the overflow menu icon when it is pressed.
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide
   * {@link StackHeaderConfigPropsAndroid.overflowIconTintColorNormal | overflowIconTintColorNormal}.
   * Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  overflowIconTintColorPressed?: ColorValue | undefined;
  /**
   * Tint color applied to the overflow menu icon when it is focused (e.g. by
   * keyboard navigation).
   *
   * @info
   * Due to native platform limitations, if you set this prop, you must also
   * provide
   * {@link StackHeaderConfigPropsAndroid.overflowIconTintColorNormal | overflowIconTintColorNormal}.
   * Otherwise, the icon will become transparent.
   *
   * @platform android
   */
  overflowIconTintColorFocused?: ColorValue | undefined;
  /**
   * Whether the header reacts to nested scroll.
   *
   * @remarks
   * Required for any other `scrollFlag*` prop to take effect.
   *
   * Changing any `scrollFlag*` at runtime while the header is partially
   * collapsed snaps it back to its fully expanded state. A fully collapsed
   * header stays collapsed, unless the new flags do not allow collapsing at
   * all - then it expands.
   *
   * @defaultValue The `'small'` header uses `false`, and the `'medium'` and
   * `'large'` headers use `true`.
   * @platform android
   */
  scrollFlagScrollEnabled?: boolean | undefined;
  /**
   * When enabled, the header re-expands as soon as the user scrolls back toward
   * the top of the content, regardless of the ScrollView's current scroll
   * position.
   *
   * @remarks
   * Without this flag, the header only begins expanding once the list has
   * reached the top of its content. Requires
   * {@link StackHeaderConfigPropsAndroid.scrollFlagScrollEnabled | scrollFlagScrollEnabled}.
   *
   * @defaultValue `false`
   * @platform android
   */
  scrollFlagEnterAlwaysEnabled?: boolean | undefined;
  /**
   * Modifies
   * {@link StackHeaderConfigPropsAndroid.scrollFlagEnterAlwaysEnabled | scrollFlagEnterAlwaysEnabled}
   * so that the initial re-entry stops at the header's collapsed height (the
   * toolbar); the remainder expands only after the ScrollView reaches the top
   * of its content.
   *
   * @remarks
   * Requires `scrollFlagEnterAlwaysEnabled`.
   *
   * This flag does not have any effect for `'small'` header.
   *
   * @defaultValue `false`
   * @platform android
   */
  scrollFlagEnterAlwaysCollapsedEnabled?: boolean | undefined;
  /**
   * When enabled, the header collapses only until its minimum height (the
   * toolbar) remains pinned at the top.
   *
   * @remarks
   * Without this flag, the entire header scrolls off the screen. Requires
   * {@link StackHeaderConfigPropsAndroid.scrollFlagScrollEnabled | scrollFlagScrollEnabled}.
   *
   * Setting this flag for `'small'` header is equivalent to disabling
   * `scrollFlagScrollEnabled`.
   *
   * @note
   * Even when this flag is disabled, a strip with the height of the system top
   * inset (status bar and display cutout) remains visible at the top.
   *
   * @defaultValue The `'small'` header uses `false`, and the `'medium'` and
   * `'large'` headers use `true`.
   * @platform android
   */
  scrollFlagExitUntilCollapsedEnabled?: boolean | undefined;
  /**
   * When enabled, the header snaps to its nearest edge (fully expanded, or
   * fully collapsed as defined by
   * {@link StackHeaderConfigPropsAndroid.scrollFlagExitUntilCollapsedEnabled | scrollFlagExitUntilCollapsedEnabled})
   * after a scroll gesture ends, instead of resting partway.
   *
   * @remarks
   * Requires
   * {@link StackHeaderConfigPropsAndroid.scrollFlagScrollEnabled | scrollFlagScrollEnabled}.
   *
   * @defaultValue The `'small'` header uses `false`, and the `'medium'` and
   * `'large'` headers use `true`.
   * @platform android
   */
  scrollFlagSnapEnabled?: boolean | undefined;
  /**
   * Whether the app bar lifts (applies a tonal/elevation shift) when content is
   * scrolled beneath it.
   *
   * @remarks
   * For reliable behavior the content scroll view should be designated with a
   * {@link ScrollViewMarker}. Without it, the app bar cannot always locate the
   * scroll view, which can cause the lifted state to flicker while scrolling.
   *
   * Applies to the `'small'` header only.
   *
   * Has no effect while
   * {@link StackHeaderConfigPropsAndroid.layoutMode | layoutMode} is
   * `'overlay'` (there is no scrolling content behavior installed in that
   * mode).
   *
   * @info
   * For `'medium'` and `'large'` headers the Material `CollapsingToolbarLayout`
   * uses a fade title-collapse mode that installs its own content scrim and
   * disables the app bar's lift-on-scroll, so this prop has no effect there.
   * The collapsed appearance of those headers is instead controlled by that
   * content scrim — see
   * {@link StackHeaderConfigPropsAndroid.scrolledBackgroundColor | scrolledBackgroundColor}.
   *
   * @defaultValue `true`
   * @platform android
   */
  liftsOnScroll?: boolean | undefined;
  /**
   * Background color of the header.
   *
   * @remarks
   * Applies to all header types. For `'medium'` / `'large'` headers this is the
   * color of the expanded state — the collapsed state color is controlled by
   * {@link StackHeaderConfigPropsAndroid.scrolledBackgroundColor | scrolledBackgroundColor}.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  backgroundColor?: ColorValue | undefined;
  /**
   * Background color of the header when content is scrolled beneath it.
   *
   * @remarks
   * For the `'small'` header, this is the lift-on-scroll target color: when
   * content is scrolled beneath the app bar, the background animates from
   * {@link StackHeaderConfigPropsAndroid.backgroundColor | backgroundColor} to
   * this color. Requires
   * {@link StackHeaderConfigPropsAndroid.liftsOnScroll | liftsOnScroll}.
   *
   * For `'medium'` / `'large'` headers, this is the color of the content scrim
   * that fades in as the header collapses. The scrim is drawn above the header
   * background (and the
   * {@link StackHeaderConfigPropsAndroid.backgroundSubview | backgroundSubview},
   * if any) but below the toolbar content.
   *
   * A translucent color is composited over the header background instead of
   * replacing it.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  scrolledBackgroundColor?: ColorValue | undefined;
  /**
   * Color of the scrim drawn in the status-bar area, masking header content
   * that scrolls under the status bar in edge-to-edge apps.
   *
   * @remarks
   * For the `'small'` header, the scrim is a constant strip pinned to the top
   * of the window, drawn above the toolbar content. An explicit color is
   * applied statically and does not follow the header's background color.
   *
   * For `'medium'` / `'large'` headers, the scrim fades in and out together
   * with the content scrim as the header collapses.
   *
   * Set to `'transparent'` to disable the scrim entirely.
   *
   * The default scrim is installed only when the color it follows resolves to a
   * fully opaque color; translucent headers stay see-through. An explicit
   * translucent color is honored and composites over the header background in
   * the status-bar area (for `'medium'` / `'large'` headers the content scrim
   * is excluded from that area while a scrim is installed, so the two scrims
   * never stack).
   *
   * @defaultValue For the `'small'` header, the scrim follows the header's
   * effective background color:
   * {@link StackHeaderConfigPropsAndroid.backgroundColor | backgroundColor} at
   * rest, animating together with the lift-on-scroll transition towards
   * {@link StackHeaderConfigPropsAndroid.scrolledBackgroundColor | scrolledBackgroundColor};
   * for `'medium'` / `'large'` headers, it matches the content scrim color
   * (`scrolledBackgroundColor`).
   * @platform android
   */
  statusBarScrimColor?: ColorValue | undefined;
  /**
   * Toolbar menu configuration.
   *
   * @remarks
   * This prop serves as initial configuration of the toolbar menu. If you want
   * to change some property in runtime, use
   * {@link StackHeaderConfigCommandsAndroid.updateToolbarMenuElements | updateToolbarMenuElements}
   * view command.
   *
   * Changing this prop at runtime rebuilds the toolbar menu and resets all of
   * its runtime state: checkbox/radio selections return to their
   * {@link StackHeaderConfigToolbarMenuItemAndroid.defaultToggled | defaultToggled}
   * and every change applied via `updateToolbarMenuElements` is discarded,
   * including batches still waiting in the queue (e.g. for an icon download).
   * Any real change counts, even one only swapping an item's icon; re-sending
   * an identical menu is a no-op and preserves the state.
   *
   * An invalid menu is rejected — for example duplicate item or group ids, a
   * {@link StackHeaderConfigToolbarMenuItemAndroid.groupID | groupID} that is
   * not declared at the same menu level, or more than one `defaultToggled` in a
   * single-selection group. A rejected menu throws an error during render.
   *
   * @platform android
   */
  toolbarMenu?: StackHeaderConfigToolbarMenuBaseAndroid | undefined;
  /**
   * Enables visual dividers between menu groups.
   *
   * @defaultValue `false`
   * @platform android >= 28
   */
  toolbarMenuGroupDividerVisible?: boolean | undefined;
  /**
   * Horizontally centers the title within the app bar.
   *
   * @remarks
   * Applies to the `'small'` header only; ignored for `'medium'` / `'large'`
   * (use
   * {@link StackHeaderConfigPropsAndroid.expandedTitleHorizontalGravity | expandedTitleHorizontalGravity}
   * /
   * {@link StackHeaderConfigPropsAndroid.collapsedTitleHorizontalGravity | collapsedTitleHorizontalGravity}
   * instead). The title is centered independently of the subtitle. Combining a
   * centered title with leading and/or center subviews is not recommended —
   * they may overlap or be laid out incorrectly.
   *
   * @defaultValue `false`
   * @platform android
   */
  titleCentered?: boolean | undefined;
  /**
   * Horizontally centers the subtitle within the app bar.
   *
   * @remarks
   * Applies to the `'small'` header only. The subtitle is centered
   * independently of the title. See
   * {@link StackHeaderConfigPropsAndroid.titleCentered | titleCentered}.
   *
   * @defaultValue `false`
   * @platform android
   */
  subtitleCentered?: boolean | undefined;
  /**
   * Horizontal alignment of the title (and subtitle) in the expanded state.
   *
   * @remarks
   * Applies to `'medium'` / `'large'` headers only; ignored for `'small'` (use
   * {@link StackHeaderConfigPropsAndroid.titleCentered | titleCentered}
   * instead). The subtitle always follows the title's alignment.
   *
   * @defaultValue `'start'`
   * @platform android
   */
  expandedTitleHorizontalGravity?:
    | StackHeaderConfigTitleHorizontalGravityAndroid
    | undefined;
  /**
   * Vertical alignment of the title (and subtitle) in the expanded state.
   *
   * @remarks
   * Applies to `'medium'` / `'large'` headers only; ignored for `'small'`.
   *
   * @defaultValue `'bottom'`
   * @platform android
   */
  expandedTitleVerticalGravity?:
    | StackHeaderConfigTitleVerticalGravityAndroid
    | undefined;
  /**
   * Horizontal alignment of the title (and subtitle) in the collapsed state.
   *
   * @remarks
   * Applies to `'medium'` / `'large'` headers only; ignored for `'small'`. The
   * subtitle always follows the title's alignment. `'center'` is further
   * affected by
   * {@link StackHeaderConfigPropsAndroid.collapsedTitleGravityMode | collapsedTitleGravityMode}.
   *
   * @defaultValue `'start'`
   * @platform android
   */
  collapsedTitleHorizontalGravity?:
    | StackHeaderConfigTitleHorizontalGravityAndroid
    | undefined;
  /**
   * Vertical alignment of the title (and subtitle) in the collapsed state.
   *
   * @remarks
   * Applies to `'medium'` / `'large'` headers only; ignored for `'small'`.
   *
   * @defaultValue `'center'`
   * @platform android
   */
  collapsedTitleVerticalGravity?:
    | StackHeaderConfigTitleVerticalGravityAndroid
    | undefined;
  /**
   * Anchor used when resolving the collapsed title's horizontal gravity.
   *
   * @remarks
   * Applies to `'medium'` / `'large'` headers only and affects only the
   * collapsed state; it is only visually meaningful when
   * {@link StackHeaderConfigPropsAndroid.collapsedTitleHorizontalGravity | collapsedTitleHorizontalGravity}
   * is `'center'`.
   *
   * @info
   * If the header is laid out during a screen transition, due to a native bug,
   * the title and the subtitle might be laid out incorrectly when
   * `'entireSpace'` gravity mode is used.
   *
   * @note
   * This is an implementation detail and may change. Because the underlying
   * Material field is set at construction time, changing this prop rebuilds the
   * header.
   *
   * @defaultValue `'availableSpace'`
   * @platform android
   */
  collapsedTitleGravityMode?:
    | StackHeaderConfigCollapsedTitleGravityModeAndroid
    | undefined;
  /**
   * Maximum number of lines for the expanded title and subtitle.
   *
   * @remarks
   * A single shared value: the same limit applies to both the expanded title
   * and the expanded subtitle. Text exceeding the limit is ellipsized.
   *
   * Applies to `'medium'` / `'large'` headers only; ignored for `'small'`. The
   * collapsed title is always a single line regardless of this value.
   *
   * A value less than `1` is invalid and falls back to `1`.
   *
   * @note
   * This is an implementation detail and may change. Changing this value at
   * runtime rebuilds the header. This is required due to a native platform
   * limitation.
   *
   * @defaultValue `1`
   * @platform android
   */
  expandedTitleMaxLines?: number | undefined;
  /**
   * Start inset of the toolbar.
   *
   * @remarks
   * The inset is a minimum: the navigation icon is positioned before it is
   * applied and is not bounded by it, so the content area starts at whichever
   * reaches further from the edge — the navigation icon's trailing edge or this
   * inset. A back button usually wins, which makes this prop inert while one is
   * visible.
   *
   * Applies to all header types. On `'medium'` / `'large'` it affects the
   * collapsed title only.
   *
   * @info
   * By default, native platform applies non-zero inset which makes centered
   * collapsed title look off-center when
   * {@link StackHeaderConfigPropsAndroid.collapsedTitleGravityMode | collapsedTitleGravityMode}
   * is `'availableSpace'`.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  toolbarContentInsetStart?: number | undefined;
  /**
   * End inset of the toolbar content area.
   *
   * @remarks
   * The end-side counterpart of
   * {@link StackHeaderConfigPropsAndroid.toolbarContentInsetStart | toolbarContentInsetStart}.
   * Applies to all header types. Like its start-side counterpart it is a
   * minimum, so it is inert while the toolbar menu shows items that already
   * reach further in.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  toolbarContentInsetEnd?: number | undefined;
  /**
   * Color of the title text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  titleFontColor?: ColorValue | undefined;
  /**
   * Font family of the title text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  titleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the title text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  titleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the title text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  titleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the title text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  titleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Color of the subtitle text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  subtitleFontColor?: ColorValue | undefined;
  /**
   * Font family of the subtitle text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  subtitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the subtitle text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  subtitleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the subtitle text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  subtitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the subtitle text.
   *
   * @remarks
   * Applies to `'small'` header only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  subtitleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Color of the expanded title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedTitleFontColor?: ColorValue | undefined;
  /**
   * Font family of the expanded title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedTitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the expanded title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedTitleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the expanded title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedTitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the expanded title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedTitleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Color of the collapsed title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedTitleFontColor?: ColorValue | undefined;
  /**
   * Font family of the collapsed title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedTitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the collapsed title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedTitleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the collapsed title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedTitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the collapsed title text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedTitleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Color of the expanded subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedSubtitleFontColor?: ColorValue | undefined;
  /**
   * Font family of the expanded subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedSubtitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the expanded subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedSubtitleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the expanded subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedSubtitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the expanded subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  expandedSubtitleFontStyle?: TextStyle['fontStyle'] | undefined;
  /**
   * Color of the collapsed subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedSubtitleFontColor?: ColorValue | undefined;
  /**
   * Font family of the collapsed subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedSubtitleFontFamily?: TextStyle['fontFamily'] | undefined;
  /**
   * Font size (SP) of the collapsed subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedSubtitleFontSize?: TextStyle['fontSize'] | undefined;
  /**
   * Font weight of the collapsed subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedSubtitleFontWeight?: TextStyle['fontWeight'] | undefined;
  /**
   * Font style of the collapsed subtitle text.
   *
   * @remarks
   * Applies to `'medium'` and `'large'` headers only.
   *
   * @defaultValue Material's default is used.
   * @platform android
   */
  collapsedSubtitleFontStyle?: TextStyle['fontStyle'] | undefined;
}
