import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestStackPreventNativeDismissSingleStack from './test-stack-prevent-native-dismiss-single-stack';
import TestStackPreventNativeDismissNestedStack from './test-stack-prevent-native-dismiss-nested-stack';
import TestStackLifecycleEvents from './test-stack-lifecycle-events';
import TestStackAnimationAndroid from './test-stack-animation-android';
import TestStackAnimationOperations from './test-stack-animation-operations';
import TestStackAnimationUpdate from './test-stack-animation-update';
import TestStackAnimationSlide from './test-stack-animation-slide';
import TestStackAnimationFade from './test-stack-animation-fade';
import TestStackAnimationIOSFrom from './test-stack-animation-ios-from';
import TestStackAnimationNone from './test-stack-animation-none';
import TestStackAnimationAndroidActivity from './test-stack-animation-android-activity';
import TestStackAnimationAndroidFullScreenSurface from './test-stack-animation-android-full-screen-surface';
import TestStackAnimationOptions from './test-stack-animation-options';
import TestStackAnimationReplace from './test-stack-animation-replace';
import TestStackAnimationPresetComposition from './test-stack-animation-preset-composition';
import TestStackAnimationCustomMotions from './test-stack-animation-custom-motions';
import TestStackAnimationCornerRadius from './test-stack-animation-corner-radius';
import TestStackAnimationEdgeExtensionAndroid from './test-stack-animation-edge-extension-android';
import TestStackAnimationSwipeDuringTransitionIOS from './test-stack-animation-swipe-during-transition-ios';
import TestStackChangeDuringSwipeIOS from './test-stack-change-during-swipe-ios';
import TestStackBackGestureIOS from './test-stack-back-gesture-ios';
import TestStackBackGestureAnimation from './test-stack-back-gesture-animation';
import TestStackBackGestureAnimationSystemButtonAndroid from './test-stack-back-gesture-animation-system-button-android';
import TestStackPressableUnderBackSwipeIOS from './test-stack-pressable-under-back-swipe-ios';
import TestStackBackSwipeArbitrationIOS from './test-stack-back-swipe-arbitration-ios';
import TestStackInteractivePopIOS from './test-stack-interactive-pop-ios';
import TestStackSwipeWhileSettlingBackIOS from './test-stack-swipe-while-settling-back-ios';
import TestStackSimpleNav from './test-stack-simple-nav';
import TestStackSubviewsAndroid from './test-stack-subviews-android';
import TestStackLiftOnScrollAndroid from './test-stack-lift-on-scroll-android';
import TestStackHeaderToolbarClipsSubviewsAndroid from './test-stack-header-toolbar-clips-subviews-android';
import TestStackSubviewsIOS from './test-stack-subviews-ios';
import TestStackHeaderMenuIOS from './test-stack-header-menu-ios';
import TestStackHeaderIconIOS from './test-stack-header-icon-ios';
import TestStackBackButtonIOS from './test-stack-back-button-ios';
import TestStackHeaderBarMinimizationIOS from './test-stack-header-bar-minimization-ios';
import TestStackHeaderBarSafeAreaAdjustmentIOS from './test-stack-header-bar-safe-area-adjustment-ios';
import TestStackBackButtonAndroid from './test-stack-back-button-android';
import TestStackOverflowIcon from './test-stack-overflow-icon-android';
import TestStackToolbarMenuCommands from './test-stack-toolbar-menu-commands-android';
import TestStackToolbarMenuDisabled from './test-stack-toolbar-menu-disabled-android';
import TestStackToolbarMenuShowAsAction from './test-stack-toolbar-menu-show-as-action-android';
import TestStackToolbarMenuTitle from './test-stack-toolbar-menu-title-android';
import TestStackToolbarMenuIcon from './test-stack-toolbar-menu-icon-android';
import TestStackToolbarMenuGroups from './test-stack-toolbar-menu-groups-android';
import TestStackToolbarNestedMenu from './test-stack-toolbar-nested-menu-android';
import TestStackToolbarMenuBatchCommands from './test-stack-toolbar-menu-batch-commands-android';
import TestStackToolbarMenuA11y from './test-stack-toolbar-menu-a11y-android';
import TestStackHeaderSubviewOnPress from './test-stack-header-subview-onpress-ios';
import TestStackHeaderSelectiveUpdates from './test-stack-header-selective-updates-ios';
import TestStackHeaderMenuOptionsIOS from './test-stack-header-menu-options-ios';
import TestStackHeaderItemIdentifierIOS from './test-stack-header-item-identifier-ios';
import TestStackHeaderItemAxisBehaviorIOS from './test-stack-header-item-axis-behavior-ios';
import TestStackHeaderItemVisibilityPriorityIOS from './test-stack-header-item-visibility-priority-ios';
import TestStackHeaderItemAppearanceIOS from './test-stack-header-item-appearance-ios';
import TestStackHeaderTitleAppearanceAndroid from './test-stack-header-title-appearance-android';
import TestStackHeaderTitleAppearanceIOS from './test-stack-header-title-appearance-ios';
import TestStackHeaderContentInsets from './test-stack-header-content-insets-android';
import TestStackHeaderBackground from './test-stack-header-background-android';
import TestStackHeaderBackgroundIOS from './test-stack-header-background-ios';
import TestStackHeaderStatusBarScrim from './test-stack-header-status-bar-scrim-android';
import TestStackColorScheme from './test-stack-color-scheme';
import TestStackHeaderHiddenRestore from './test-stack-header-hidden-restore-android';
import TestStackHostOffsetAndroid from './test-stack-host-offset-android';
import TestStackLayoutDirection from './test-stack-layout-direction';
import TestStackToolbarMenuState from './test-stack-toolbar-menu-state-android';
// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestStackPreventNativeDismissSingleStack } from './test-stack-prevent-native-dismiss-single-stack';
export { default as TestStackPreventNativeDismissNestedStack } from './test-stack-prevent-native-dismiss-nested-stack';
export { default as TestStackLifecycleEvents } from './test-stack-lifecycle-events';
export { default as TestStackAnimationAndroid } from './test-stack-animation-android';
export { default as TestStackAnimationOperations } from './test-stack-animation-operations';
export { default as TestStackAnimationUpdate } from './test-stack-animation-update';
export { default as TestStackAnimationSlide } from './test-stack-animation-slide';
export { default as TestStackAnimationFade } from './test-stack-animation-fade';
export { default as TestStackAnimationIOSFrom } from './test-stack-animation-ios-from';
export { default as TestStackAnimationNone } from './test-stack-animation-none';
export { default as TestStackAnimationAndroidActivity } from './test-stack-animation-android-activity';
export { default as TestStackAnimationAndroidFullScreenSurface } from './test-stack-animation-android-full-screen-surface';
export { default as TestStackAnimationOptions } from './test-stack-animation-options';
export { default as TestStackAnimationReplace } from './test-stack-animation-replace';
export { default as TestStackAnimationPresetComposition } from './test-stack-animation-preset-composition';
export { default as TestStackAnimationCustomMotions } from './test-stack-animation-custom-motions';
export { default as TestStackAnimationCornerRadius } from './test-stack-animation-corner-radius';
export { default as TestStackAnimationEdgeExtensionAndroid } from './test-stack-animation-edge-extension-android';
export { default as TestStackAnimationSwipeDuringTransitionIOS } from './test-stack-animation-swipe-during-transition-ios';
export { default as TestStackChangeDuringSwipeIOS } from './test-stack-change-during-swipe-ios';
export { default as TestStackBackGestureIOS } from './test-stack-back-gesture-ios';
export { default as TestStackBackGestureAnimation } from './test-stack-back-gesture-animation';
export { default as TestStackBackGestureAnimationSystemButtonAndroid } from './test-stack-back-gesture-animation-system-button-android';
export { default as TestStackPressableUnderBackSwipeIOS } from './test-stack-pressable-under-back-swipe-ios';
export { default as TestStackBackSwipeArbitrationIOS } from './test-stack-back-swipe-arbitration-ios';
export { default as TestStackInteractivePopIOS } from './test-stack-interactive-pop-ios';
export { default as TestStackSwipeWhileSettlingBackIOS } from './test-stack-swipe-while-settling-back-ios';
export { default as TestStackSimpleNav } from './test-stack-simple-nav';
export { default as TestStackSubviewsAndroid } from './test-stack-subviews-android';
export { default as TestStackLiftOnScrollAndroid } from './test-stack-lift-on-scroll-android';
export { default as TestStackHeaderToolbarClipsSubviewsAndroid } from './test-stack-header-toolbar-clips-subviews-android';
export { default as TestStackSubviewsIOS } from './test-stack-subviews-ios';
export { default as TestStackHeaderIconIOS } from './test-stack-header-icon-ios';
export { default as TestStackHeaderItemIdentifierIOS } from './test-stack-header-item-identifier-ios';
export { default as TestStackHeaderItemAxisBehaviorIOS } from './test-stack-header-item-axis-behavior-ios';
export { default as TestStackHeaderItemVisibilityPriorityIOS } from './test-stack-header-item-visibility-priority-ios';
export { default as TestStackHeaderItemAppearanceIOS } from './test-stack-header-item-appearance-ios';
export { default as TestStackHeaderMenuIOS } from './test-stack-header-menu-ios';
export { default as TestStackHeaderMenuOptionsIOS } from './test-stack-header-menu-options-ios';
export { default as TestStackHeaderSelectiveUpdatesIOS } from './test-stack-header-selective-updates-ios';
export { default as TestStackHeaderSubviewOnPressIOS } from './test-stack-header-subview-onpress-ios';
export { default as TestStackBackButtonIOS } from './test-stack-back-button-ios';
export { default as TestStackHeaderBarMinimizationIOS } from './test-stack-header-bar-minimization-ios';
export { default as TestStackHeaderBarSafeAreaAdjustmentIOS } from './test-stack-header-bar-safe-area-adjustment-ios';
export { default as TestStackBackButtonAndroid } from './test-stack-back-button-android';
export { default as TestStackOverflowIcon } from './test-stack-overflow-icon-android';
export { default as TestStackToolbarMenuCommands } from './test-stack-toolbar-menu-commands-android';
export { default as TestStackToolbarMenuDisabled } from './test-stack-toolbar-menu-disabled-android';
export { default as TestStackToolbarMenuGroups } from './test-stack-toolbar-menu-groups-android';
export { default as TestStackToolbarMenuShowAsAction } from './test-stack-toolbar-menu-show-as-action-android';
export { default as TestStackToolbarMenuTitle } from './test-stack-toolbar-menu-title-android';
export { default as TestStackToolbarMenuIcon } from './test-stack-toolbar-menu-icon-android';
export { default as TestStackToolbarNestedMenu } from './test-stack-toolbar-nested-menu-android';
export { default as TestStackToolbarMenuBatchCommands } from './test-stack-toolbar-menu-batch-commands-android';
export { default as TestStackToolbarMenuA11y } from './test-stack-toolbar-menu-a11y-android';
export { default as TestStackHeaderTitleAppearanceAndroid } from './test-stack-header-title-appearance-android';
export { default as TestStackHeaderTitleAppearanceIOS } from './test-stack-header-title-appearance-ios';
export { default as TestStackHeaderContentInsets } from './test-stack-header-content-insets-android';
export { default as TestStackHeaderBackground } from './test-stack-header-background-android';
export { default as TestStackHeaderBackgroundIOS } from './test-stack-header-background-ios';
export { default as TestStackHeaderStatusBarScrim } from './test-stack-header-status-bar-scrim-android';
export { default as TestStackColorScheme } from './test-stack-color-scheme';
export { default as TestStackHeaderHiddenRestore } from './test-stack-header-hidden-restore-android';
export { default as TestStackHostOffsetAndroid } from './test-stack-host-offset-android';
export { default as TestStackLayoutDirection } from './test-stack-layout-direction';
export { default as TestStackToolbarMenuState } from './test-stack-toolbar-menu-state-android';
const scenarios = {
  TestStackPreventNativeDismissSingleStack,
  TestStackPreventNativeDismissNestedStack,
  TestStackLifecycleEvents,
  TestStackAnimationAndroid,
  TestStackAnimationOperations,
  TestStackAnimationUpdate,
  TestStackAnimationSlide,
  TestStackAnimationFade,
  TestStackAnimationIOSFrom,
  TestStackAnimationNone,
  TestStackAnimationAndroidActivity,
  TestStackAnimationAndroidFullScreenSurface,
  TestStackAnimationOptions,
  TestStackAnimationReplace,
  TestStackAnimationPresetComposition,
  TestStackAnimationCustomMotions,
  TestStackAnimationCornerRadius,
  TestStackAnimationEdgeExtensionAndroid,
  TestStackAnimationSwipeDuringTransitionIOS,
  TestStackChangeDuringSwipeIOS,
  TestStackBackGestureIOS,
  TestStackBackGestureAnimation,
  TestStackBackGestureAnimationSystemButtonAndroid,
  TestStackPressableUnderBackSwipeIOS,
  TestStackBackSwipeArbitrationIOS,
  TestStackInteractivePopIOS,
  TestStackSwipeWhileSettlingBackIOS,
  TestStackSimpleNav,
  TestStackSubviewsAndroid,
  TestStackLiftOnScrollAndroid,
  TestStackHeaderToolbarClipsSubviewsAndroid,
  TestStackSubviewsIOS,
  TestStackHeaderMenuIOS,
  TestStackHeaderIconIOS,
  TestStackHeaderItemIdentifierIOS,
  TestStackHeaderItemAxisBehaviorIOS,
  TestStackHeaderItemVisibilityPriorityIOS,
  TestStackHeaderItemAppearanceIOS,
  TestStackHeaderSubviewOnPress,
  TestStackHeaderSelectiveUpdates,
  TestStackHeaderMenuOptionsIOS,
  TestStackBackButtonIOS,
  TestStackHeaderBarMinimizationIOS,
  TestStackHeaderBarSafeAreaAdjustmentIOS,
  TestStackBackButtonAndroid,
  TestStackOverflowIcon,
  TestStackToolbarMenuCommands,
  TestStackToolbarMenuDisabled,
  TestStackToolbarMenuGroups,
  TestStackToolbarMenuShowAsAction,
  TestStackToolbarMenuTitle,
  TestStackToolbarMenuIcon,
  TestStackToolbarNestedMenu,
  TestStackToolbarMenuBatchCommands,
  TestStackToolbarMenuA11y,
  TestStackHeaderTitleAppearanceAndroid,
  TestStackHeaderTitleAppearanceIOS,
  TestStackToolbarMenuState,
  TestStackHeaderContentInsets,
  TestStackHeaderBackground,
  TestStackHeaderBackgroundIOS,
  TestStackHeaderStatusBarScrim,
  TestStackColorScheme,
  TestStackHeaderHiddenRestore,
  TestStackHostOffsetAndroid,
  TestStackLayoutDirection,
};

const StackScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'Stack v5',
  details: 'Single feature tests for new stack implementation',
  scenarios,
};

export default StackScenarioGroup;
