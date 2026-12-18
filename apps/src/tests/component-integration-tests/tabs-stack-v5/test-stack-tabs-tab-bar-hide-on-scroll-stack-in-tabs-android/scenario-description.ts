import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack in Tabs - tab bar hide on scroll (Android)',
  key: 'test-stack-tabs-tab-bar-hide-on-scroll-stack-in-tabs-android',
  details:
    'Tests android.tabBarHideOnScroll of Tabs with a Stack v5 in a tab: the ' +
    'tab bar follows the scroll of a list on a screen of that Stack, also ' +
    'below a collapsing header.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
