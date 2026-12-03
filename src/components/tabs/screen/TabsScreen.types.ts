import type {
  NativeSyntheticEvent,
  StyleProp,
  ViewProps,
  ViewStyle,
} from 'react-native';

import type { TabsScreenPropsIOS } from './TabsScreen.ios.types';
import type { TabsScreenPropsAndroid } from './TabsScreen.android.types';
import type { InterfaceOrientation } from '../../shared/types';

// #region General helpers

export type EmptyObject = Record<string, never>;

export type TabsScreenEventHandler<T> = (
  event: NativeSyntheticEvent<T>,
) => void;

// Currently iOS-only, but we plan to support it on Android
export type TabsScreenOrientation = InterfaceOrientation | 'inherit';

/**
 * Transition played when switching to a tab screen.
 *
 * @remarks
 * The following values are supported:
 * - `'default'` — the system transition (e.g. a cross-fade on iOS 18 and 26).
 * - `'none'` — the tab screen is shown immediately, without any animation.
 */
export type TabsScreenAnimation = 'default' | 'none';

// #endregion General helpers

export interface TabsScreenPropsBase {
  // Control
  /**
   * @summary Identifies screen, e.g. when receiving onNativeFocusChange event.
   *
   * @platform android, ios
   */
  screenKey: string;
  /**
   * @summary When set to `true`, prevents native tab selection for this screen.
   *
   * @default false
   *
   * @platform android, ios
   */
  preventNativeSelection?: boolean | undefined;

  // General
  children?: ViewProps['children'] | undefined;
  style?: StyleProp<Pick<ViewStyle, 'backgroundColor'>> | undefined;
  /**
   * @summary Title of the tab screen, displayed in the tab bar item.
   *
   * @platform android, ios
   */
  title?: string | undefined;
  /**
   * @summary Specifies content of tab bar item badge.
   *
   * On iOS, badge is displayed as regular string.
   *
   * On Android, the value is interpreted in the following order:
   * - if the string can be parsed to integer, displays the value as a number;
   * - otherwise if the string is empty, displays "small dot" badge;
   * - otherwise, displays the value as a text.
   *
   * @platform android, ios
   */
  badgeValue?: string | undefined;
  /**
   * @summary Specifies which special effects (also known as microinteractions)
   * are enabled for the tab screen.
   *
   * For repeated tab selection (selecting already focused tab bar item),
   * there are 2 supported special effects:
   * - `popToRoot` - when Stack is nested inside tab screen and repeated
   *   selection is detected, the Stack will pop to root screen,
   * - `scrollToTop` - when there is a ScrollView in first descendant
   *   chain from tab screen and repeated selection is detected, ScrollView
   *   will be scrolled to top.
   *
   * `popToRoot` has priority over `scrollToTop`.
   *
   * @default All special effects are enabled by default.
   *
   * @platform android, ios
   */
  specialEffects?:
    | {
        repeatedTabSelection?:
          | {
              /**
               * @default true
               */
              popToRoot?: boolean | undefined;
              /**
               * @default true
               */
              scrollToTop?: boolean | undefined;
            }
          | undefined;
      }
    | undefined;
  /**
   * @summary Specifies supported orientations for the tab screen.
   *
   * Procedure for determining supported orientations:
   * 1. Traversal initiates from the root component and moves to the
   *    deepest child possible.
   * 2. Components are queried for their supported orientations:
   *    - if `orientation` is explicitly set (e.g., `portrait`,
   *      `landscape`), it is immediately used,
   *    - if `orientation` is set to `inherit`, the parent component
   *      is queried.
   *
   * Note that:
   * - some components (like `SplitHost`) may choose not to query
   *   its child components,
   * - Stack v4 (legacy) implementation returns some supported orientations,
   *   overriding orientation from the tab screen **unless** the Stack v4
   *   screen has no explicit `screenOrientation` prop and
   *   `featureFlags.experiment.iosOrientationInheritanceFixEnabled` is
   *   enabled (the default), in which case it returns `inherit` and no
   *   longer overrides the parent (see
   *   https://github.com/software-mansion/react-native-screens/pull/4408).
   *
   * The following values are currently supported:
   *
   * - `inherit` - tab screen supports the same orientations as parent
   *   component,
   * - `all` - tab screen supports all orientations,
   * - `allButUpsideDown` - tab screen supports all but the upside-down
   *   portrait interface orientation,
   * - `portrait` - tab screen supports both portrait-up and portrait-down
   *   interface orientations,
   * - 'portraitUp' - tab screen supports a portrait-up interface
   *   orientation,
   * - `portraitDown` - tab screen supports a portrait-down interface
   *   orientation,
   * - `landscape` - tab screen supports both landscape-left and
   *   landscape-right interface orientations,
   * - `landscapeLeft` - tab screen supports landscape-left interface
   *   orientaion,
   * - `landscapeRight` - tab screen supports landscape-right interface
   *   orientaion.
   *
   * The supported values (apart from `inherit`, `portrait`, `portraitUp`,
   * `portraitDown`) correspond to the official UIKit documentation:
   *
   * @see {@link https://developer.apple.com/documentation/uikit/uiinterfaceorientationmask|UIInterfaceOrientationMask}
   *
   * @default inherit
   *
   * @platform ios
   */
  orientation?: TabsScreenOrientation | undefined;
  /**
   * Specifies the transition played when this tab screen gets selected.
   *
   * @remarks
   * The value of the destination screen is used: switching from tab A to
   * tab B plays B's `animation`. This applies both to user-initiated and
   * programmatic tab changes.
   *
   * Currently, switching to the "More" tab (shown when there are more tabs
   * than the tab bar can display) always plays the system transition, even
   * when it shows a tab screen with `animation: 'none'` opened earlier from
   * its list. Opening a tab screen from the "More" list uses the navigation
   * push animation. Leaving the "More" tab for a tab in the tab bar follows
   * that tab's `animation`.
   *
   * @tip
   * Useful e.g. when tab screens are transparent and share a background
   * rendered behind {@link Tabs.Host}: with the system cross-fade, both
   * screens are visible at the same time during the transition.
   *
   * @defaultValue `'default'`
   * @platform ios
   */
  animation?: TabsScreenAnimation | undefined;

  // Accessibility
  /**
   * @summary testID for the TabsScreen
   */
  testID?: string | undefined;
  /**
   * @summary accessibilityLabel for the TabsScreen
   */
  accessibilityLabel?: string | undefined;
  /**
   * @summary testID for the TabBarItem
   */
  tabBarItemTestID?: string | undefined;
  /**
   * @summary accessibilityLabel for the TabBarItem
   *
   * @supported iOS, Android API level >=26
   */
  tabBarItemAccessibilityLabel?: string | undefined;

  // Events
  /**
   * @summary A callback that gets invoked when the tab screen will appear.
   * This is called as soon as the transition begins.
   *
   * @platform android, ios
   */
  onWillAppear?: TabsScreenEventHandler<EmptyObject> | undefined;
  /**
   * @summary A callback that gets invoked when the tab screen did appear.
   * This is called as soon as the transition ends.
   *
   * @platform android, ios
   */
  onDidAppear?: TabsScreenEventHandler<EmptyObject> | undefined;
  /**
   * @summary A callback that gets invoked when the tab screen will disappear.
   * This is called as soon as the transition begins.
   *
   * @platform android, ios
   */
  onWillDisappear?: TabsScreenEventHandler<EmptyObject> | undefined;
  /**
   * @summary A callback that gets invoked when the tab screen did disappear.
   * This is called as soon as the transition ends.
   *
   * @platform android, ios
   */
  onDidDisappear?: TabsScreenEventHandler<EmptyObject> | undefined;
}

export interface TabsScreenProps extends TabsScreenPropsBase {
  ios?: TabsScreenPropsIOS | undefined;
  android?: TabsScreenPropsAndroid | undefined;
}
