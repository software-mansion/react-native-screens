import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Hide On Scroll',
  key: 'test-tabs-tab-bar-hide-on-scroll-android',
  details:
    'Tests the android.tabBarHideOnScroll prop on TabsHost - the tab bar ' +
    'moves out of the screen when the content scrolls down and comes back ' +
    'when it scrolls up.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
