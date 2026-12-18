import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tabs in Stack - tab bar hide on scroll (Android)',
  key: 'test-stack-tabs-tab-bar-hide-on-scroll-tabs-in-stack-android',
  details:
    'Tests android.tabBarHideOnScroll of Tabs that are nested in a screen ' +
    'of a Stack v5 with a collapsing header: the header and the tab bar ' +
    'both follow the scroll of a list in a tab.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
