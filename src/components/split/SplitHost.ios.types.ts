import type {
  InterfaceOrientationIOS,
  ColorScheme,
  EmptyEventPayload,
  NativeEventHandler,
} from '../shared/types';

/**
 * Payload of the
 * {@link SplitHostPropsIOS.onDisplayModeWillChange | onDisplayModeWillChange}
 * event.
 *
 * @experimental
 */
export type SplitHostDisplayModeWillChangeEventIOS = {
  /**
   * Display mode of the Split before the change.
   *
   * @platform ios
   */
  currentDisplayMode: SplitHostDisplayModeIOS;
  /**
   * Display mode of the Split after the change.
   *
   * @platform ios
   */
  nextDisplayMode: SplitHostDisplayModeIOS;
};

/**
 * Visibility of the button for changing the Split display mode.
 *
 * @remarks
 * The following values are currently supported:
 * - `'automatic'` — the visibility of the display mode button is set by
 *   system
 * - `'always'` — the display mode button is always visible
 * - `'never'` — the display mode button is always hidden
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/displaymodebuttonvisibility-swift.enum | UISplitViewController.DisplayModeButtonVisibility}
 *
 * @experimental
 */
export type SplitHostDisplayModeButtonVisibilityIOS =
  | 'always'
  | 'automatic'
  | 'never';

/**
 * Split behavior of a Split.
 *
 * @remarks
 * The following values are currently supported:
 * - `'automatic'` — chosen by the OS, the appropriate split behavior is based
 *   on the device and the current app size
 * - `'displace'` — the main column is moved partially offscreen, making a
 *   space for sidebars
 * - `'overlay'` — the sidebars are partially covering main column
 * - `'tile'` — the sidebars appear side-by-side with the main column
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/splitbehavior-swift.enum | UISplitViewController.SplitBehavior}
 *
 * @experimental
 */
export type SplitHostSplitBehaviorIOS =
  | 'automatic'
  | 'displace'
  | 'overlay'
  | 'tile';

/**
 * Side on which the primary sidebar of a Split is placed.
 *
 * @remarks
 * The following values are currently supported:
 * - `'leading'` — primary sidebar is placed on the leading edge of the
 *   interface
 * - `'trailing'` — primary sidebar is placed on the trailing edge of the
 *   interface
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/primaryedge-swift.enum | UISplitViewController.PrimaryEdge}
 *
 * @experimental
 */
export type SplitHostPrimaryColumnEdgeIOS = 'leading' | 'trailing';

/**
 * Background style of the primary view controller of a Split.
 *
 * @remarks
 * The following values are currently supported:
 * - `'automatic'` — chosen by the OS, the appropriate background style is based
 *   on the device preferences
 * - `'none'` — a style that has no visual effect on the background appearance
 *   of the primary view controller
 * - `'sidebar'` — a style that applies a blurred effect to the background of
 *   the primary view controller
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/backgroundstyle | UISplitViewController.BackgroundStyle}
 *
 * @experimental
 */
export type SplitHostPrimaryColumnBackgroundStyleIOS =
  | 'automatic'
  | 'none'
  | 'sidebar';

/**
 * Display mode of a Split.
 *
 * @remarks
 * The following values are currently supported:
 * - `'automatic'` — display mode is chosen by the OS, the appropriate display
 *   mode is based on the device and the current app size
 * - `'secondaryOnly'` — only the secondary column is displayed
 * - `'oneBesideSecondary'` — a sidebar is displayed side-by-side with the
 *   secondary column
 * - `'twoBesideSecondary'` — two sidebars are displayed side-by-side with the
 *   secondary column
 * - `'oneOverSecondary'` — one sidebar is displayed over the secondary column
 * - `'twoOverSecondary'` — two sidebars are displayed over the secondary
 *   column
 * - `'twoDisplaceSecondary'` — two sidebars are displacing the secondary
 *   column, moving it partially offscreen
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/displaymode-swift.enum | UISplitViewController.DisplayMode}
 *
 * @experimental
 */
export type SplitHostDisplayModeIOS =
  | 'automatic'
  | 'secondaryOnly'
  | 'oneBesideSecondary'
  | 'oneOverSecondary'
  | 'twoBesideSecondary'
  | 'twoOverSecondary'
  | 'twoDisplaceSecondary';

/**
 * Supported orientations of a Split.
 *
 * @remarks
 * Accepts any {@link InterfaceOrientationIOS} value, plus:
 * - `'inherit'` — Split supports the same orientations as parent component.
 *
 * @see {@link https://developer.apple.com/documentation/uikit/uiinterfaceorientationmask | UIInterfaceOrientationMask}
 *
 * @experimental
 */
export type SplitInterfaceOrientationIOS = InterfaceOrientationIOS | 'inherit';

/**
 * Color scheme used by a Split and any child containers.
 *
 * @remarks
 * The following values are currently supported:
 * - `'inherit'` — the interface style from parent,
 * - `'light'` — the light interface style,
 * - `'dark'` — the dark interface style.
 *
 * @experimental
 */
export type SplitColorSchemeIOS = ColorScheme | 'inherit';

/**
 * Widths of the columns of a Split.
 *
 * @experimental
 */
export interface SplitHostColumnMetricsIOS {
  /**
   * Minimum width for the primary sidebar.
   *
   * @remarks
   * Specifies the minimum width for the primary column in the Split layout,
   * typically representing the leftmost sidebar.
   *
   * @platform ios
   */
  primaryColumnMinimumWidth?: number | undefined;
  /**
   * Maximum width for the primary sidebar.
   *
   * @remarks
   * Specifies the maximum width (in points) for the primary column in the
   * Split layout, typically representing the leftmost sidebar.
   *
   * @platform ios
   */
  primaryColumnMaximumWidth?: number | undefined;
  /**
   * Preferred width for the primary sidebar.
   *
   * @remarks
   * Specifies the preferred width (in points or as a fraction for percentage
   * width support) for the primary column in the Split layout, typically
   * representing the leftmost sidebar.
   *
   * @platform ios
   */
  primaryColumnPreferredWidthOrFraction?: number | undefined;
  /**
   * Minimum width for the intermediate sidebar.
   *
   * @remarks
   * Specifies the minimum width (in points) for the supplementary column in
   * the Split layout, typically representing the intermediate sidebar.
   *
   * @platform ios
   */
  supplementaryColumnMinimumWidth?: number | undefined;
  /**
   * Maximum width for the intermediate sidebar.
   *
   * @remarks
   * Specifies the maximum width (in points) for the supplementary column in
   * the Split layout, typically representing the intermediate sidebar.
   *
   * @platform ios
   */
  supplementaryColumnMaximumWidth?: number | undefined;
  /**
   * Preferred width for the intermediate sidebar.
   *
   * @remarks
   * Specifies the preferred width (in points or as a fraction for percentage
   * width support) for the supplementary column in the Split layout,
   * typically representing the intermediate sidebar.
   *
   * @platform ios
   */
  supplementaryColumnPreferredWidthOrFraction?: number | undefined;
  /**
   * Minimum width for the secondary component.
   *
   * @remarks
   * Specifies the minimum width (in points) for the secondary column in the
   * Split layout, typically for the view with the main content.
   *
   * @platform ios >= 26
   */
  secondaryColumnMinimumWidth?: number | undefined;
  /**
   * Preferred width for the secondary component.
   *
   * @remarks
   * Specifies the preferred width (in points or as a fraction for percentage
   * width support) for the secondary column in the Split layout, typically
   * for the view with the main content.
   *
   * @platform ios >= 26
   */
  secondaryColumnPreferredWidthOrFraction?: number | undefined;
  /**
   * Minimum width for the inspector component.
   *
   * @remarks
   * Specifies the minimum width (in points) for the inspector column in the
   * Split layout, typically the view which is providing additional data about
   * the secondary column.
   *
   * @platform ios >= 26
   */
  inspectorColumnMinimumWidth?: number | undefined;
  /**
   * Maximum width for the inspector component.
   *
   * @remarks
   * Specifies the maximum width (in points) for the inspector column in the
   * Split layout, typically the view which is providing additional data about
   * the secondary column.
   *
   * @platform ios >= 26
   */
  inspectorColumnMaximumWidth?: number | undefined;
  /**
   * Preferred width for the inspector component.
   *
   * @remarks
   * Specifies the preferred width (in points or as a fraction for percentage
   * width support) for the inspector column in the Split layout, typically
   * the view which is providing additional data about the secondary column.
   *
   * @platform ios >= 26
   */
  inspectorColumnPreferredWidthOrFraction?: number | undefined;
}

/**
 * Sidebar column of a Split.
 *
 * @remarks
 * The following values are currently supported:
 * - `'primary'` — the primary sidebar
 * - `'supplementary'` — the supplementary sidebar
 *
 * @experimental
 */
export type SplitHostSidebarColumnIOS = 'primary' | 'supplementary';

/**
 * Column of a Split.
 *
 * @remarks
 * The following values are currently supported:
 * - `'primary'` — the primary sidebar is shown
 * - `'supplementary'` — the supplementary sidebar is shown
 * - `'secondary'` — the secondary (main content) column is shown
 *
 * @experimental
 */
export type SplitHostNavigableColumnIOS =
  | SplitHostSidebarColumnIOS
  | 'secondary';

/**
 * iOS-specific commands of {@link Split.Host}, available through the
 * {@link SplitHostCommands.ios | ios} key of {@link SplitHostCommands}.
 *
 * @experimental
 */
export interface SplitHostCommandsIOS {
  /**
   * Shows a column.
   *
   * @param column - The column to show.
   * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/show(_:) | UISplitViewController.show(_:)}
   * @platform ios
   */
  show: (column: SplitHostNavigableColumnIOS) => void;
  /**
   * Hides a sidebar column using UIKit's native transition to the closest
   * supported display mode. UIKit does not support hiding the secondary column.
   *
   * @param column - The sidebar column to hide.
   * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/hide(_:) | UISplitViewController.hide(_:)}
   * @platform ios
   */
  hide: (column: SplitHostSidebarColumnIOS) => void;
}

/**
 * iOS-specific props for {@link Split.Host}.
 *
 * @experimental
 */
export interface SplitHostPropsIOS {
  /**
   * An object describing bounds for column widths.
   *
   * @remarks
   * It supports definitions for the following columns:
   *
   * - `primary` - the leftmost sidebar
   * - `supplementary` - the intermediate sidebar
   *
   * On iOS 26 or higher, it also supports definitions for:
   *
   * - `secondary` - the view with the main content
   * - `inspector` - the view which is providing additional data about the
   *   secondary column
   *
   * @platform ios
   */
  columnMetrics?: SplitHostColumnMetricsIOS | undefined;
  /**
   * Determines whether the button for changing the Split display mode is
   * visible on the screen.
   *
   * @defaultValue `'automatic'`
   * @platform ios
   */
  displayModeButtonVisibility?:
    | SplitHostDisplayModeButtonVisibilityIOS
    | undefined;
  /**
   * A callback that gets invoked when the Split was collapsed to a single
   * column.
   *
   * @platform ios
   */
  onCollapse?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * A callback that gets invoked when the Split displayMode is about to
   * change.
   *
   * @remarks
   * The purpose of this callback is tracking displayMode updates on host from
   * the JS side. These updates might be a consequence of some native
   * interactions, like pressing native button or performing swipe gesture.
   *
   * @platform ios
   */
  onDisplayModeWillChange?:
    | NativeEventHandler<SplitHostDisplayModeWillChangeEventIOS>
    | undefined;
  /**
   * A callback that gets invoked when the Split was expanded to multiple
   * columns.
   *
   * @platform ios
   */
  onExpand?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * A callback that gets invoked when the Split inspector is either
   * programmatically hidden (in column presentation) or dismissed (in modal
   * presentation).
   *
   * @remarks
   * The purpose of this callback depends on whether the Split is collapsed or
   * expanded.
   *
   * @platform ios >= 26
   */
  onInspectorHide?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * Specifies supported orientations for the Split.
   *
   * @remarks
   * Procedure for determining supported orientations:
   * 1. Traversal initiates from the root component and moves to the
   *    deepest child possible.
   * 2. Components are queried for their supported orientations:
   *    - if `orientation` is explicitly set (e.g., `portrait`,
   *      `landscape`), it is immediately used,
   *    - if `orientation` is set to `inherit`, the parent component
   *      is queried.
   *
   * @defaultValue `'inherit'`
   * @platform ios
   */
  orientation?: SplitInterfaceOrientationIOS | undefined;
  /**
   * Specifies the color scheme used by the container and any child
   * containers.
   *
   * @defaultValue `'inherit'`
   * @platform ios
   */
  colorScheme?: SplitColorSchemeIOS | undefined;
  /**
   * Determines whether gestures are enabled to change the display mode.
   *
   * @defaultValue `true`
   * @platform ios
   */
  presentsWithGesture?: boolean | undefined;
  /**
   * Specifies the display mode which will be preferred to use, if the layout
   * requirements are met.
   *
   * @remarks
   * Preferred means that we may only suggest the OS which layout we're
   * expecting, but the final decision is dependent on the device's type and
   * size class.
   *
   * @defaultValue `'automatic'`
   * @platform ios
   */
  preferredDisplayMode?: SplitHostDisplayModeIOS | undefined;
  /**
   * Specifies the split behavior which will be preferred to use, if the layout
   * requirements are met.
   *
   * @remarks
   * Preferred means that we may only suggest the OS which layout we're
   * expecting, but the final decision is dependent on the device's type and
   * size class.
   *
   * @defaultValue `'automatic'`
   * @platform ios
   */
  preferredSplitBehavior?: SplitHostSplitBehaviorIOS | undefined;
  /**
   * Specifies the background style of the primary view controller.
   *
   * @remarks
   * According to Apple's documentation, `'sidebar'` is meant for iPad apps
   * running on macOS (Mac Catalyst) and has no effect on iOS. At runtime, it
   * does have an effect since iOS 26.
   *
   * @defaultValue `'automatic'`
   * @see {@link https://developer.apple.com/documentation/uikit/uisplitviewcontroller/primarybackgroundstyle | UISplitViewController.primaryBackgroundStyle}
   * @platform ios >= 26
   */
  primaryColumnBackgroundStyle?:
    | SplitHostPrimaryColumnBackgroundStyleIOS
    | undefined;
  /**
   * Indicates on which side primary sidebar is placed, affecting the split
   * view layout.
   *
   * @defaultValue `'leading'`
   * @platform ios
   */
  primaryColumnEdge?: SplitHostPrimaryColumnEdgeIOS | undefined;
  /**
   * Determines whether inspector column should be displayed.
   *
   * @remarks
   * Inspector will be displayed on the trailing edge of the main (secondary)
   * column (for expanded Split) or as a modal (for collapsed Split). The
   * result on the interface for this prop depends on whether the Split is
   * collapsed or expanded.
   *
   * @defaultValue `false`
   * @platform ios >= 26
   */
  inspectorVisible?: boolean | undefined;
  /**
   * Determines whether a button to toggle to and from secondaryOnly display
   * mode is visible.
   *
   * @defaultValue `false`
   * @platform ios
   */
  secondaryToggleButtonVisible?: boolean | undefined;
  /**
   * Specifies which column should be shown when the split view collapses to a
   * single column.
   *
   * @remarks
   * When the split view transitions from an expanded to a collapsed layout
   * (e.g. rotating an iPad to portrait), this prop determines which column
   * becomes the top (visible) column.
   *
   * @defaultValue The system default behavior is used.
   * @platform ios
   */
  topColumnForCollapsing?: SplitHostNavigableColumnIOS | undefined;
}
