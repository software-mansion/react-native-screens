import type { ScenarioGroup } from '@apps/tests/shared/helpers';
import TestTabsInStackStableEnterTransition from './test-stack-tabs-tabs-in-stack-stable-enter-transition';
import { default as TestStackTabsStackInTabsBaseNavigation } from './test-stack-tabs-stack-in-tabs-base-navigation';
import { default as TestStackTabsStackInTabsHeaderPersistence } from './test-stack-tabs-stack-in-tabs-header-persistence';
import TestStackTabsTabBarSidebarPreferredPlacementStackInTabs from './test-stack-tabs-tab-bar-sidebar-preferred-placement-stack-in-tabs-ios';
import TestStackTabsTabBarHideOnScrollTabsInStackAndroid from './test-stack-tabs-tab-bar-hide-on-scroll-tabs-in-stack-android';
import TestStackTabsTabBarHideOnScrollStackInTabsAndroid from './test-stack-tabs-tab-bar-hide-on-scroll-stack-in-tabs-android';

export { default as TestTabsInStackStableEnterTransition } from './test-stack-tabs-tabs-in-stack-stable-enter-transition';
export { default as TestStackTabsStackInTabsBaseNavigation } from './test-stack-tabs-stack-in-tabs-base-navigation';
export { default as TestStackTabsStackInTabsHeaderPersistence } from './test-stack-tabs-stack-in-tabs-header-persistence';
export { default as TestStackTabsTabBarSidebarPreferredPlacementStackInTabs } from './test-stack-tabs-tab-bar-sidebar-preferred-placement-stack-in-tabs-ios';
export { default as TestStackTabsTabBarHideOnScrollTabsInStackAndroid } from './test-stack-tabs-tab-bar-hide-on-scroll-tabs-in-stack-android';
export { default as TestStackTabsTabBarHideOnScrollStackInTabsAndroid } from './test-stack-tabs-tab-bar-hide-on-scroll-stack-in-tabs-android';

const scenarios = {
  TestTabsInStackStableEnterTransition,
  TestStackTabsStackInTabsBaseNavigation,
  TestStackTabsStackInTabsHeaderPersistence,
  TestStackTabsTabBarSidebarPreferredPlacementStackInTabs,
  TestStackTabsTabBarHideOnScrollTabsInStackAndroid,
  TestStackTabsTabBarHideOnScrollStackInTabsAndroid,
};

const StackTabsScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'Stack V5 & Native Tabs Integration Tests',
  details: 'Test interaction between StackContainer and TabsContainer',
  scenarios,
};

export default StackTabsScenarioGroup;
