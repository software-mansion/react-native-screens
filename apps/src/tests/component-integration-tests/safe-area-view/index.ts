import type { ScenarioGroup } from '@apps/tests/shared/helpers';
import TestSavStackSavBelowHeaderSavInStackIOS from './test-sav-stack-sav-below-header-sav-in-stack-ios';
import TestSavStackSavBelowInlineHeaderSavInStackAndroid from './test-sav-stack-sav-below-inline-header-sav-in-stack-android';
import TestSavStackSavBelowOverlayHeaderSavInStackAndroid from './test-sav-stack-sav-below-overlay-header-sav-in-stack-android';
import TestSavStackSavFollowsHeaderSavInStackIOS from './test-sav-stack-sav-follows-header-sav-in-stack-ios';
import TestSavStackSavInNestedStackSavInStackAndroid from './test-sav-stack-sav-in-nested-stack-sav-in-stack-android';
import TestSavStackSavInNestedTabsSavInStackAndroid from './test-sav-stack-sav-in-nested-tabs-sav-in-stack-android';
import TestSavStackSavWithScrollViewSavInStack from './test-sav-stack-sav-with-scroll-view-sav-in-stack';

export { default as TestSavStackSavBelowHeaderSavInStackIOS } from './test-sav-stack-sav-below-header-sav-in-stack-ios';
export { default as TestSavStackSavBelowInlineHeaderSavInStackAndroid } from './test-sav-stack-sav-below-inline-header-sav-in-stack-android';
export { default as TestSavStackSavBelowOverlayHeaderSavInStackAndroid } from './test-sav-stack-sav-below-overlay-header-sav-in-stack-android';
export { default as TestSavStackSavFollowsHeaderSavInStackIOS } from './test-sav-stack-sav-follows-header-sav-in-stack-ios';
export { default as TestSavStackSavInNestedStackSavInStackAndroid } from './test-sav-stack-sav-in-nested-stack-sav-in-stack-android';
export { default as TestSavStackSavInNestedTabsSavInStackAndroid } from './test-sav-stack-sav-in-nested-tabs-sav-in-stack-android';
export { default as TestSavStackSavWithScrollViewSavInStack } from './test-sav-stack-sav-with-scroll-view-sav-in-stack';

const scenarios = {
  TestSavStackSavBelowHeaderSavInStackIOS,
  TestSavStackSavBelowInlineHeaderSavInStackAndroid,
  TestSavStackSavBelowOverlayHeaderSavInStackAndroid,
  TestSavStackSavFollowsHeaderSavInStackIOS,
  TestSavStackSavInNestedStackSavInStackAndroid,
  TestSavStackSavInNestedTabsSavInStackAndroid,
  TestSavStackSavWithScrollViewSavInStack,
};

const SavScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'SafeAreaView Integration Tests',
  details: 'Integration tests for SafeAreaView with other components',
  scenarios,
};

export default SavScenarioGroup;
