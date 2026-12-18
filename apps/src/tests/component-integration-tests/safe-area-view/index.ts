import type { ScenarioGroup } from '@apps/tests/shared/helpers';
import TestSavFormSheetSavAtDetentsSavInFormSheet from './test-sav-form-sheet-sav-at-detents-sav-in-form-sheet';
import TestSavSplitSavInColumnsSavInSplitIOS from './test-sav-split-sav-in-columns-sav-in-split-ios';
import TestSavStackInsetsDuringTransitionSavInStack from './test-sav-stack-insets-during-transition-sav-in-stack';
import TestSavStackProviderAdditionalInsetsProviderInStack from './test-sav-stack-provider-additional-insets-provider-in-stack';
import TestSavStackSavBelowHeaderSavInStackIOS from './test-sav-stack-sav-below-header-sav-in-stack-ios';
import TestSavStackSavBelowInlineHeaderSavInStackAndroid from './test-sav-stack-sav-below-inline-header-sav-in-stack-android';
import TestSavStackSavBelowOverlayHeaderSavInStackAndroid from './test-sav-stack-sav-below-overlay-header-sav-in-stack-android';
import TestSavStackSavFollowsHeaderSavInStackIOS from './test-sav-stack-sav-follows-header-sav-in-stack-ios';
import TestSavStackSavInNestedStackSavInStackAndroid from './test-sav-stack-sav-in-nested-stack-sav-in-stack-android';
import TestSavStackSavInNestedTabsSavInStackAndroid from './test-sav-stack-sav-in-nested-tabs-sav-in-stack-android';
import TestSavTabsProviderAdditionalInsetsProviderInTabs from './test-sav-tabs-provider-additional-insets-provider-in-tabs';
import TestSavTabsSavAboveTabBarSavInTabsAndroid from './test-sav-tabs-sav-above-tab-bar-sav-in-tabs-android';

export { default as TestSavFormSheetSavAtDetentsSavInFormSheet } from './test-sav-form-sheet-sav-at-detents-sav-in-form-sheet';
export { default as TestSavSplitSavInColumnsSavInSplitIOS } from './test-sav-split-sav-in-columns-sav-in-split-ios';
export { default as TestSavStackInsetsDuringTransitionSavInStack } from './test-sav-stack-insets-during-transition-sav-in-stack';
export { default as TestSavStackProviderAdditionalInsetsProviderInStack } from './test-sav-stack-provider-additional-insets-provider-in-stack';
export { default as TestSavStackSavBelowHeaderSavInStackIOS } from './test-sav-stack-sav-below-header-sav-in-stack-ios';
export { default as TestSavStackSavBelowInlineHeaderSavInStackAndroid } from './test-sav-stack-sav-below-inline-header-sav-in-stack-android';
export { default as TestSavStackSavBelowOverlayHeaderSavInStackAndroid } from './test-sav-stack-sav-below-overlay-header-sav-in-stack-android';
export { default as TestSavStackSavFollowsHeaderSavInStackIOS } from './test-sav-stack-sav-follows-header-sav-in-stack-ios';
export { default as TestSavStackSavInNestedStackSavInStackAndroid } from './test-sav-stack-sav-in-nested-stack-sav-in-stack-android';
export { default as TestSavStackSavInNestedTabsSavInStackAndroid } from './test-sav-stack-sav-in-nested-tabs-sav-in-stack-android';
export { default as TestSavTabsProviderAdditionalInsetsProviderInTabs } from './test-sav-tabs-provider-additional-insets-provider-in-tabs';
export { default as TestSavTabsSavAboveTabBarSavInTabsAndroid } from './test-sav-tabs-sav-above-tab-bar-sav-in-tabs-android';

const scenarios = {
  TestSavFormSheetSavAtDetentsSavInFormSheet,
  TestSavSplitSavInColumnsSavInSplitIOS,
  TestSavStackInsetsDuringTransitionSavInStack,
  TestSavStackProviderAdditionalInsetsProviderInStack,
  TestSavStackSavBelowHeaderSavInStackIOS,
  TestSavStackSavBelowInlineHeaderSavInStackAndroid,
  TestSavStackSavBelowOverlayHeaderSavInStackAndroid,
  TestSavStackSavFollowsHeaderSavInStackIOS,
  TestSavStackSavInNestedStackSavInStackAndroid,
  TestSavStackSavInNestedTabsSavInStackAndroid,
  TestSavTabsProviderAdditionalInsetsProviderInTabs,
  TestSavTabsSavAboveTabBarSavInTabsAndroid,
};

const SavScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'SafeAreaView Integration Tests',
  details: 'Integration tests for SafeAreaView with other components',
  scenarios,
};

export default SavScenarioGroup;
