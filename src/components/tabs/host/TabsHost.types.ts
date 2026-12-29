import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import type { TabsHostPropsAndroid } from './TabsHost.android.types';
import type { TabsHostPropsIOS } from './TabsHost.ios.types';
import type {
  ColorScheme,
  Direction,
  NativeEventHandler,
} from '../../shared/types';

// #region Control

/**
 * Navigation state requested from JS, passed to
 * {@link TabsHostPropsBase.navStateRequest | navStateRequest}.
 */
export type TabsHostNavStateRequest = {
  /**
   * Valid screen key.
   *
   * @remarks
   * It must correspond to the
   * {@link TabsScreenPropsBase.screenKey | screenKey} of one of the
   * {@link Tabs.Screen} components.
   *
   * @platform android, ios
   */
  selectedScreenKey: string;
  /**
   * Provenance of the navigation state this request is derived from.
   *
   * @remarks
   * The provenance value establishes a relationship between different
   * navigation state instances held by given state holder. The assumption is
   * that when the navigation state is progressed (modified), the provenance
   * number is incremented. This creates a relationship where we can say:
   *
   * 1. State with provenance = n + 1 has been derived from state with
   * provenance = n.
   * 2. For two given navigation states A and B, we can say that A *is stale*
   * iff `A.provenance <= B.provenance`.
   *
   * This allows us to mitigate and resolve state conflicts that can happen with
   * asynchronous navigation.
   *
   * Currently, the native implementation of {@link Tabs.Host} is the state
   * holder.
   *
   * Pass here THE PROVENANCE OF THE LAST ACKNOWLEDGED state you received from
   * native side via {@link TabsHostPropsBase.onTabSelect | onTabSelect}. In
   * other words this should be the provenance number of last confirmed state
   * you base your update request on.
   *
   * It is named `baseProvenance` (rather than `provenance`) to disambiguate it
   * from the `provenance` field on the {@link TabsHostTabSelectEvent} payload,
   * which carries the provenance of the state *resulting* from a transition.
   *
   * @platform android, ios
   */
  baseProvenance: number;
};

// #endregion Control

// #region General helpers

/**
 * Origin (actor) that requested a tab transition.
 *
 * @remarks
 * The following values are supported:
 * - `'user'` — direct native UI interaction (e.g. tab bar tap, iOS tab
 *   drag-and-drop).
 * - `'programmaticJS'` — JS-initiated request delivered via the
 *   {@link TabsHostPropsBase.navStateRequest | navStateRequest} prop.
 * - `'programmaticNative'` — request initiated from the native side by an
 *   actor integrating directly against the native container.
 * - `'implicit'` — platform side effect not attributable to an explicit actor
 *   (e.g. UIKit reshuffling the selection during a horizontal size-class
 *   transition on iPad). Currently only emitted on iOS.
 */
export type TabsHostTabSelectionActionOrigin =
  | 'user'
  | 'programmaticJS'
  | 'programmaticNative'
  | 'implicit';

/**
 * Payload of the event emitted when a tab selection occurs on the native side.
 *
 * @remarks
 * This event is emitted both for user-initiated and programmatic tab changes.
 * It carries the resulting navigation state along with metadata about the
 * selection context.
 */
export type TabsHostTabSelectEvent = {
  /**
   * Screen key of the newly selected tab.
   *
   * @platform android, ios
   */
  selectedScreenKey: string;
  /**
   * Provenance of the navigation state after the selection.
   *
   * @platform android, ios
   */
  provenance: number;
  /**
   * Whether the same tab that was already selected has been selected again.
   *
   * @platform android, ios
   */
  isRepeated: boolean;
  /**
   * Whether the selection triggered a special effect (e.g. scroll-to-top on
   * repeated selection).
   *
   * @platform android, ios
   */
  hasTriggeredSpecialEffect: boolean;
  /**
   * Origin (actor) that requested this tab transition.
   *
   * @platform android, ios
   */
  actionOrigin: TabsHostTabSelectionActionOrigin;
};

/**
 * Reason why a tab selection request was rejected by the native side.
 *
 * @remarks
 * The following values are supported:
 * - `'stale'` — the update was based on a stale navigation state, meaning a
 *   newer state has already been applied. Only reported when
 *   {@link TabsHostPropsBase.rejectsStaleNavStateUpdates | rejectsStaleNavStateUpdates}
 *   is enabled.
 * - `'repeated'` — the requested tab is already selected.
 */
export type TabsHostTabSelectionRejectionReason = 'stale' | 'repeated';

/**
 * Payload of the event emitted when the native side rejects a tab selection
 * request.
 *
 * @remarks
 * Contains the currently active navigation state (`selectedScreenKey`,
 * `provenance`) alongside the rejected request details, so that the JS side
 * can reconcile its state.
 *
 * @see {@link TabsHostTabSelectionRejectionReason} for possible rejection reasons.
 * @see {@link TabsHostPropsBase.rejectsStaleNavStateUpdates | rejectsStaleNavStateUpdates}
 */
export type TabsHostTabSelectionRejectedEvent = {
  /**
   * Screen key of the currently selected (active) tab.
   *
   * @platform android, ios
   */
  selectedScreenKey: string;
  /**
   * Provenance of the currently active navigation state.
   *
   * @platform android, ios
   */
  provenance: number;
  /**
   * Screen key of the tab whose selection was rejected.
   *
   * @platform android, ios
   */
  rejectedScreenKey: string;
  /**
   * Base provenance of the rejected navigation state update.
   *
   * @platform android, ios
   */
  rejectedBaseProvenance: number;
  /**
   * Reason the selection was rejected.
   *
   * @platform android, ios
   */
  rejectionReason: TabsHostTabSelectionRejectionReason;
};

/**
 * Payload of the event emitted when the native side prevents a tab selection
 * because the target screen has
 * {@link TabsScreenPropsBase.preventsNativeSelection | preventsNativeSelection}
 * enabled.
 */
export type TabsHostTabSelectionPreventedEvent = {
  /**
   * Screen key of the currently selected (active) tab.
   *
   * @platform android, ios
   */
  selectedScreenKey: string;
  /**
   * Provenance of the currently active navigation state.
   *
   * @platform android, ios
   */
  provenance: number;
  /**
   * Screen key of the tab whose selection was prevented.
   *
   * @platform android, ios
   */
  preventedScreenKey: string;
};

/**
 * Color scheme used by Tabs and any child containers.
 *
 * @remarks
 * The following values are currently supported:
 * - `'inherit'` — the interface style from parent,
 * - `'light'` — the light interface style,
 * - `'dark'` — the dark interface style.
 */
export type TabsColorScheme = ColorScheme | 'inherit';

/**
 * Layout direction of Tabs, their views and child containers.
 *
 * @remarks
 * The following values are currently supported:
 * - `'inherit'` — uses parent's layout direction,
 * - `'ltr'` — forces left-to-right layout direction,
 * - `'rtl'` — forces right-to-left layout direction.
 */
export type TabsDirection = Direction | 'inherit';

/**
 * Style of the native container of {@link Tabs.Host}.
 */
export type TabsHostNativeContainerStyleProps = {
  /**
   * Specifies the background color of the native container.
   *
   * @platform android, ios
   */
  backgroundColor?: ViewStyle['backgroundColor'] | undefined;
};

// #endregion General helpers

/**
 * Cross-platform props for {@link Tabs.Host}.
 */
export interface TabsHostPropsBase {
  // Control
  /**
   * Allows to pass desired navigation state request to the native side. It also
   * determines initial navigation state after first render.
   *
   * @remarks
   * This prop can be thought of as a "next navigation state suggestion for the
   * native side". Depending on configuration and the provenance of the update
   * the update might get accepted or rejected.
   *
   * @see {@link TabsHostPropsBase.rejectsStaleNavStateUpdates | rejectsStaleNavStateUpdates}
   * @platform android, ios
   */
  navStateRequest: TabsHostNavStateRequest;
  /**
   * If `true`, the native side will reject any navigation state updates coming
   * from JS if they are stale.
   *
   * @remarks
   * A navigation state update is considered stale if it is based on a stale
   * state ({@link TabsHostNavStateRequest.baseProvenance} indicates the base
   * state). A state is stale, when at the time of executing update, there
   * already had been accepted a newer state of different origin.
   *
   * This can happen, when an update from JS is dispatched, but before it
   * reaches the native side, another update happens on UI thread, e.g. user
   * selects another tab. For such situations, where to-be-applied navigation
   * state update had been dispatched w/o full context of actual navigation
   * state you can toggle this prop. Please note, that above definition means,
   * that a JS update won't be rejected if you send a series of updates with the
   * same provenance, unless some action has been taken by the user "in the
   * meantime".
   *
   * If an update is rejected due to being stale, the
   * {@link TabsHostPropsBase.onTabSelectionRejected | onTabSelectionRejected}
   * event will be emitted with details of the rejected update and the currently
   * active navigation state.
   *
   * @defaultValue `false`
   * @platform android, ios
   */
  rejectsStaleNavStateUpdates?: boolean | undefined;
  // General
  /**
   * Tabs of the host, declared with {@link Tabs.Screen}.
   *
   * @platform android, ios
   */
  children: NonNullable<ViewProps['children']>;
  /**
   * Whether the tab bar is visible.
   *
   * @remarks
   * On iOS 18+, whether the change is animated is controlled by
   * {@link TabsHostPropsBase.tabBarVisibilityAnimated | tabBarVisibilityAnimated}.
   *
   * @defaultValue `true`
   * @platform android, ios
   */
  tabBarVisible?: boolean | undefined;
  // Currently iOS-only, but we plan to support it on Android
  /**
   * Whether changes of {@link TabsHostPropsBase.tabBarVisible | tabBarVisible}
   * are animated.
   *
   * @remarks
   * When `true`, the tab bar is hidden and shown with the system transition
   * (`UITabBarController.setTabBarHidden(_:animated:)`). When `false`, the
   * tab bar disappears and reappears immediately.
   *
   * On versions earlier than iOS 18, the tab bar visibility is never animated,
   * regardless of this prop.
   *
   * @defaultValue `true`
   * @platform ios >= 18
   */
  tabBarVisibilityAnimated?: boolean | undefined;
  /**
   * Allows for native container view customization.
   *
   * @note
   * This is an implementation detail and may change. On Android, style is
   * applied to `FrameLayout` that wraps currently focused screen and
   * `BottomNavigationView`. On iOS, style is applied to `UITabBarController`'s
   * view.
   *
   * @platform android, ios
   */
  nativeContainerStyle?:
    | StyleProp<TabsHostNativeContainerStyleProps>
    | undefined;
  /**
   * Specifies the layout direction of the native container, its views and child
   * containers.
   *
   * @remarks
   * On iOS, the value will fallback to direction of the **native** app
   * (`userInterfaceLayoutDirection`), potentially ignoring `react-native`'s
   * override (e.g. when `forceRTL` is used).
   *
   * @tip
   * To mitigate this, you can pass `'ltr'`/`'rtl'` to this property depending
   * on the value of `I18nManager.isRTL`.
   *
   * @note
   * This is an implementation detail and may change. On Android, this property
   * relies on `react-native`'s `style.direction` (which sets native Android
   * `layoutDirection` View property). Property is propagated via the view
   * hierarchy. The value will fallback to direction set on one of the parent
   * views.
   *
   * On iOS, this property sets `layoutDirection` trait override for the native
   * tab bar controller. Property is propagated via the native trait system.
   *
   * @defaultValue `'inherit'`
   * @platform android, ios
   */
  direction?: TabsDirection | undefined;
  /**
   * Specifies the color scheme used by the container and any child containers.
   *
   * @defaultValue `'inherit'`
   * @platform android, ios
   */
  colorScheme?: TabsColorScheme | undefined;
  // Events
  /**
   * A callback that gets invoked when a tab is selected, also when the selected
   * tab is selected again.
   *
   * @platform android, ios
   */
  onTabSelect?: NativeEventHandler<TabsHostTabSelectEvent> | undefined;
  /**
   * A callback that gets invoked when the native side rejects a tab selection
   * request.
   *
   * @see {@link TabsHostTabSelectionRejectedEvent}
   * @platform android, ios
   */
  onTabSelectionRejected?:
    | NativeEventHandler<TabsHostTabSelectionRejectedEvent>
    | undefined;
  /**
   * A callback that gets invoked when the native side prevents a tab selection
   * because the target screen has
   * {@link TabsScreenPropsBase.preventsNativeSelection | preventsNativeSelection}
   * enabled.
   *
   * @see {@link TabsHostTabSelectionPreventedEvent}
   * @platform android, ios
   */
  onTabSelectionPrevented?:
    | NativeEventHandler<TabsHostTabSelectionPreventedEvent>
    | undefined;
}

/**
 * Props for {@link Tabs.Host}.
 */
export interface TabsHostProps extends TabsHostPropsBase {
  /**
   * iOS-specific props.
   *
   * @platform ios
   */
  ios?: TabsHostPropsIOS | undefined;
  /**
   * Android-specific props.
   *
   * @platform android
   */
  android?: TabsHostPropsAndroid | undefined;
}
