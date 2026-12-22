import type {
  StackHeaderConfigMenuSelectionHandler,
  StackHeaderConfigPressHandler,
} from '../StackHeaderConfig.types';
import type { StackPlatformIconIOS } from '../StackHeaderConfig.ios.types';

/**
 * Behavior of a menu item.
 *
 * @remarks
 * The following values are available:
 * - `'action'` — a button that fires
 *   {@link StackHeaderConfigMenuItemIOS.onPress | onPress} when tapped. Cannot
 *   be used inside a
 *   {@link StackHeaderConfigMenuIOS.usesSingleSelection | usesSingleSelection}
 *   menu.
 * - `'toggle'` — a stateful item whose on/off state is tracked automatically.
 *   Toggle items do not fire `onPress`; instead, parent menu (or Single
 *   Selection Root in case of
 *   {@link StackHeaderConfigMenuIOS.usesSingleSelection | usesSingleSelection})
 *   is passed currently selected items with
 *   {@link StackHeaderConfigMenuIOS.onSelectionChange | onSelectionChange}.
 * - `'automatic'` — resolved at render time: becomes `'toggle'` when the item
 *   is under `usesSingleSelection` hierarchy, `'action'` otherwise.
 */
export type StackHeaderConfigMenuItemTypeIOS =
  | 'action'
  | 'toggle'
  | 'automatic';

/**
 * Represents a single actionable item inside a {@link StackHeaderConfigMenuIOS}
 * menu.
 *
 * @remarks
 * A menu item is a leaf element that the user can interact with.
 * Depending on its {@link StackHeaderConfigMenuItemIOS.itemType | itemType},
 * the item behaves as a one-shot action or a stateful toggle.
 */
export interface StackHeaderConfigMenuItemIOS {
  /**
   * Unique identifier of the menu item.
   *
   * @remarks
   * Used to locate the item inside a menu tree and to identify selected items
   * in {@link StackHeaderConfigMenuIOS.onSelectionChange | onSelectionChange}
   * callback.
   *
   * @platform ios
   */
  id: string;
  /**
   * Marks this object as a menu item definition.
   *
   * @platform ios
   */
  type: 'menuItem';
  /**
   * Title displayed for the menu item.
   *
   * @platform ios
   */
  title?: string | undefined;
  /**
   * Determines the behavior of the menu item.
   *
   * @defaultValue `'automatic'`
   * @platform ios
   */
  itemType?: StackHeaderConfigMenuItemTypeIOS | undefined;
  /**
   * Initial on/off state of a toggle item.
   *
   * @remarks
   * Only meaningful when
   * {@link StackHeaderConfigMenuItemIOS.itemType | itemType} resolves to
   * `'toggle'`. Inside a
   * {@link StackHeaderConfigMenuIOS.usesSingleSelection | usesSingleSelection}
   * hierarchy, at most one item can set this to `true`.
   *
   * The initial state does not trigger
   * {@link StackHeaderConfigMenuIOS.onSelectionChange | onSelectionChange} at
   * mount time.
   *
   * The selection returns to this value when the menu changes or when the
   * header item is removed and added again, which includes moving it between
   * `leadingItems` and `trailingItems`. A change of either `menu` or
   * `menuRepresentation` of a header item resets both of them. Everything
   * else keeps it, e.g. navigating away and back or reordering header items
   * within `leadingItems` or `trailingItems`.
   * A reset does not trigger `onSelectionChange`.
   *
   * @defaultValue `false`
   * @platform ios
   */
  defaultToggled?: boolean | undefined;
  /**
   * Icon displayed for the menu item.
   *
   * @remarks
   * Supports SF Symbols, xcassets, and image sources. For async image sources,
   * the menu item renders without an icon first and updates when loaded.
   *
   * @platform ios
   */
  icon?: StackPlatformIconIOS | undefined;
  /**
   * Callback invoked when the menu item is pressed.
   *
   * @remarks
   * Fires only for items whose effective type is `'action'`. For toggle items,
   * this callback will not fire — use
   * {@link StackHeaderConfigMenuIOS.onSelectionChange | onSelectionChange} on
   * the parent menu instead.
   *
   * @platform ios
   */
  onPress?: StackHeaderConfigPressHandler | undefined;
  /**
   * Keeps the menu presented after this item is tapped.
   *
   * @remarks
   * When enabled, selecting this item will not dismiss the menu, allowing the
   * user to continue interacting with other items.
   *
   * This prop should only be used for items in top-level menus.
   *
   * @defaultValue `false`
   * @platform ios >= 16
   */
  keepsMenuPresented?: boolean | undefined;
}

/**
 * Represents a menu (or submenu) that groups
 * {@link StackHeaderConfigMenuElementIOS} children.
 *
 * @remarks
 * A menu is a container that can hold both leaf items
 * ({@link StackHeaderConfigMenuItemIOS}) and nested menus. Set
 * {@link StackHeaderConfigMenuIOS.usesSingleSelection | usesSingleSelection} to
 * `true` to make the menu behave like a radio group across its entire
 * hierarchy.
 *
 * The topmost menu that enables this prop becomes Single Selection Root. Only
 * the root receives
 * {@link StackHeaderConfigMenuIOS.onSelectionChange | onSelectionChange} event,
 * with exactly one item id passed to the callback. Only one item may be
 * selected, across the whole hierarchy under Single Selection Root (even when
 * mixing items and nested menus). Previously selected item is deselected
 * automatically. Multiple Single Selection Roots may exist only if their
 * hierarchy is completely separate.
 */
export interface StackHeaderConfigMenuIOS {
  /**
   * Unique identifier of the menu.
   *
   * @remarks
   * Used to locate the menu inside a tree and as the reference when querying or
   * manipulating menu state.
   *
   * @platform ios
   */
  id: string;
  /**
   * Marks this object as a menu definition.
   *
   * @platform ios
   */
  type: 'menu';
  /**
   * Title displayed for the menu.
   *
   * @platform ios
   */
  title?: string | undefined;
  /**
   * Enables single selection mode for this menu and its descendants.
   *
   * @remarks
   * The topmost menu with `usesSingleSelection` enabled becomes Single
   * Selection Root. At most one toggle item in the entire hierarchy rooted at
   * this menu can be selected at a time.
   *
   * Items with {@link StackHeaderConfigMenuItemIOS.itemType | itemType} set to
   * `'automatic'` are resolved to `'toggle'` inside a `usesSingleSelection`
   * hierarchy. `'action'` items are disallowed.
   *
   * @defaultValue `false`
   * @platform ios
   */
  usesSingleSelection?: boolean | undefined;
  /**
   * Icon displayed for the submenu.
   *
   * @remarks
   * Supports SF Symbols, xcassets, and image sources. For async image sources,
   * the menu renders without an icon first and updates when loaded.
   *
   * @platform ios
   */
  icon?: StackPlatformIconIOS | undefined;
  /**
   * Displays the menu inline with parent menu instead of as a submenu.
   *
   * @remarks
   * A menu displayed inline is rendered directly inside its parent menu,
   * with horizontal bars separating it from the surrounding items.
   *
   * @defaultValue `false`
   * @platform ios
   */
  displaysInline?: boolean | undefined;
  /**
   * Displays the menu as a row of compact items (palette).
   *
   * @remarks
   * When enabled, the menu children are rendered as a horizontal palette
   * row instead of a vertical list. Best suited for menus with icon-only items.
   *
   * @defaultValue `false`
   * @platform ios >= 17
   */
  displaysAsPalette?: boolean | undefined;
  /**
   * Child elements of this menu.
   *
   * @remarks
   * Each child is either a {@link StackHeaderConfigMenuItemIOS} (leaf) or
   * another {@link StackHeaderConfigMenuIOS}, allowing arbitrarily nested menu
   * trees.
   *
   * @platform ios
   */
  children: StackHeaderConfigMenuElementIOS[];
  /**
   * Callback invoked when the set of selected toggle items changes.
   *
   * @remarks
   * Receives an array of IDs of all currently selected toggle items in this
   * menu's hierarchy. For Single Selection Root, the array always has one item.
   * When defined below Single Selection Root, the callback doesn't fire. In
   * regular non-single-selection case, only changes to direct children are
   * reflected.
   *
   * @platform ios
   */
  onSelectionChange?: StackHeaderConfigMenuSelectionHandler | undefined;
}

/**
 * A menu element type.
 *
 * @remarks
 * A menu element is either a {@link StackHeaderConfigMenuIOS | menu} (container
 * with children) or a {@link StackHeaderConfigMenuItemIOS | menu item}
 * (actionable leaf).
 */
export type StackHeaderConfigMenuElementIOS =
  | StackHeaderConfigMenuIOS
  | StackHeaderConfigMenuItemIOS;
