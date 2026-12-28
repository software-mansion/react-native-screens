import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestTabsSimpleNav from './test-tabs-simple-nav';
import TestTabsPreventNativeSelection from './test-tabs-prevent-native-selection';
import TestTabsStaleUpdateRejection from './test-tabs-stale-update-rejection';
import TestTabsNavigationStateSearchTab from './test-tabs-navigation-state-search-tab';
import TestTabsAppearanceDefinedBySelectedTab from './test-tabs-appearance-defined-by-selected-tab';
import TestTabsTabBarColorScheme from './test-tabs-tab-bar-color-scheme';
import TestTabsOverrideScrollViewContentInset from './test-tabs-override-scroll-view-content-inset-ios';
import TestTabsTabBarHidden from './test-tabs-tab-bar-hidden';
import TestTabsTabBarHiddenPressableInteraction from './test-tabs-tab-bar-hidden-pressable-interaction';
import TestTabsTabBarInitiallyHidden from './test-tabs-tab-bar-initially-hidden';
import TestTabsTabBarLayoutDirection from './test-tabs-tab-bar-layout-direction';
import TestTabsIMEInsets from './test-tabs-ime-insets-android';
import TestTabsSpecialEffectsScrollToTop from './test-tabs-special-effects-scroll-to-top';
import TestTabsLifecycleEvents from './test-tabs-lifecycle-events';
import TestTabsNativeContainerStyle from './test-tabs-native-container-style';
import TestTabsGeneralAppearanceNoLiquidGlass from './test-tabs-general-appearance-no-liquid-glass-ios';
import TestTabsGeneralAppearance from './test-tabs-general-appearance-android';
import TestTabsLayoutAppearances from './test-tabs-layout-appearances-ios';
import TestTabsItemIcon from './test-tabs-item-icon';
import TestTabsItemIconTintAndSize from './test-tabs-item-icon-tint-and-size';
import TestTabsItemTitle from './test-tabs-item-title';
import TestTabsItemBadge from './test-tabs-item-badge';
import TestTabsSystemItem from './test-tabs-system-item-ios';
import TestTabsMoreNavigationController from './test-tabs-more-navigation-controller-ios';
import TestTabsTabBarMinimizeBehavior from './test-tabs-tab-bar-minimize-behavior-ios';
import TestTabsTabBarControllerMode from './test-tabs-tab-bar-controller-mode-ios';
import TestTabsProminentScreenKey from './test-tabs-prominent-screen-key-ios';
import TestTabsBottomAccessoryLayout from './test-tabs-bottom-accessory-layout-ios';
import TestTabsBottomAccessoryVisibility from './test-tabs-bottom-accessory-visibility-ios';
import TestTabsBottomAccessorySize from './test-tabs-bottom-accessory-size-ios';
import TestTabsScreenOrientation from './test-tabs-screen-orientation';
import TestTabsTabBarExperimentalUserInterfaceStyle from './test-tabs-tab-bar-experimental-user-interface-style-ios';
import TestTabsDynamicTabCount from './test-tabs-dynamic-tab-count';
import TestTabsAnimation from './test-tabs-animation-ios';
import TestTabsItemLayout from './test-tabs-item-layout-android';
import TestTabsItemExpandedActiveIndicator from './test-tabs-item-expanded-active-indicator-android';
import TestTabsItemExpandedActiveIndicatorPadding from './test-tabs-item-expanded-active-indicator-padding-android';
import TestTabsItemSpacing from './test-tabs-item-spacing-android';
// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestTabsSimpleNav } from './test-tabs-simple-nav';
export { default as TestTabsPreventNativeSelection } from './test-tabs-prevent-native-selection';
export { default as TestTabsStaleUpdateRejection } from './test-tabs-stale-update-rejection';
export { default as TestTabsNavigationStateSearchTab } from './test-tabs-navigation-state-search-tab';
export { default as TestTabsAppearanceDefinedBySelectedTab } from './test-tabs-appearance-defined-by-selected-tab';
export { default as TestTabsTabBarColorScheme } from './test-tabs-tab-bar-color-scheme';
export { default as TestTabsOverrideScrollViewContentInset } from './test-tabs-override-scroll-view-content-inset-ios';
export { default as TestTabsTabBarHidden } from './test-tabs-tab-bar-hidden';
export { default as TestTabsTabBarHiddenPressableInteraction } from './test-tabs-tab-bar-hidden-pressable-interaction';
export { default as TestTabsTabBarInitiallyHidden } from './test-tabs-tab-bar-initially-hidden';
export { default as TestTabsTabBarLayoutDirection } from './test-tabs-tab-bar-layout-direction';
export { default as TestTabsIMEInsets } from './test-tabs-ime-insets-android';
export { default as TestTabsSpecialEffectsScrollToTop } from './test-tabs-special-effects-scroll-to-top';
export { default as TestTabsLifecycleEvents } from './test-tabs-lifecycle-events';
export { default as TestTabsNativeContainerStyle } from './test-tabs-native-container-style';
export { default as TestTabsGeneralAppearanceNoLiquidGlass } from './test-tabs-general-appearance-no-liquid-glass-ios';
export { default as TestTabsGeneralAppearance } from './test-tabs-general-appearance-android';
export { default as TestTabsLayoutAppearances } from './test-tabs-layout-appearances-ios';
export { default as TestTabsItemIcon } from './test-tabs-item-icon';
export { default as TestTabsItemIconTintAndSize } from './test-tabs-item-icon-tint-and-size';
export { default as TestTabsItemTitle } from './test-tabs-item-title';
export { default as TestTabsItemBadge } from './test-tabs-item-badge';
export { default as TestTabsSystemItem } from './test-tabs-system-item-ios';
export { default as TestTabsMoreNavigationController } from './test-tabs-more-navigation-controller-ios';
export { default as TestTabsTabBarMinimizeBehavior } from './test-tabs-tab-bar-minimize-behavior-ios';
export { default as TestTabsTabBarControllerMode } from './test-tabs-tab-bar-controller-mode-ios';
export { default as TestTabsProminentScreenKey } from './test-tabs-prominent-screen-key-ios';
export { default as TestTabsBottomAccessoryLayout } from './test-tabs-bottom-accessory-layout-ios';
export { default as TestTabsBottomAccessoryVisibility } from './test-tabs-bottom-accessory-visibility-ios';
export { default as TestTabsBottomAccessorySize } from './test-tabs-bottom-accessory-size-ios';
export { default as TestTabsScreenOrientation } from './test-tabs-screen-orientation';
export { default as TestTabsTabBarExperimentalUserInterfaceStyle } from './test-tabs-tab-bar-experimental-user-interface-style-ios';
export { default as TestTabsDynamicTabCount } from './test-tabs-dynamic-tab-count';
export { default as TestTabsAnimation } from './test-tabs-animation-ios';
export { default as TestTabsItemLayout } from './test-tabs-item-layout-android';
export { default as TestTabsItemExpandedActiveIndicator } from './test-tabs-item-expanded-active-indicator-android';
export { default as TestTabsItemExpandedActiveIndicatorPadding } from './test-tabs-item-expanded-active-indicator-padding-android';
export { default as TestTabsItemSpacing } from './test-tabs-item-spacing-android';

const scenarios = {
  TestTabsSimpleNav,
  TestTabsPreventNativeSelection,
  TestTabsStaleUpdateRejection,
  TestTabsNavigationStateSearchTab,
  TestTabsAppearanceDefinedBySelectedTab,
  TestTabsTabBarColorScheme,
  TestTabsOverrideScrollViewContentInset,
  TestTabsTabBarHidden,
  TestTabsTabBarHiddenPressableInteraction,
  TestTabsTabBarInitiallyHidden,
  TestTabsTabBarLayoutDirection,
  TestTabsIMEInsets,
  TestTabsSpecialEffectsScrollToTop,
  TestTabsLifecycleEvents,
  TestTabsNativeContainerStyle,
  TestTabsGeneralAppearanceNoLiquidGlass,
  TestTabsGeneralAppearance,
  TestTabsLayoutAppearances,
  TestTabsItemIcon,
  TestTabsItemIconTintAndSize,
  TestTabsItemTitle,
  TestTabsItemBadge,
  TestTabsSystemItem,
  TestTabsMoreNavigationController,
  TestTabsTabBarMinimizeBehavior,
  TestTabsTabBarControllerMode,
  TestTabsProminentScreenKey,
  TestTabsBottomAccessoryLayout,
  TestTabsBottomAccessoryVisibility,
  TestTabsBottomAccessorySize,
  TestTabsScreenOrientation,
  TestTabsTabBarExperimentalUserInterfaceStyle,
  TestTabsDynamicTabCount,
  TestTabsAnimation,
  TestTabsItemLayout,
  TestTabsItemExpandedActiveIndicator,
  TestTabsItemExpandedActiveIndicatorPadding,
  TestTabsItemSpacing,
};

const TabsScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'Tabs',
  details: 'Single feature tests for tabs',
  scenarios,
};

export default TabsScenarioGroup;
