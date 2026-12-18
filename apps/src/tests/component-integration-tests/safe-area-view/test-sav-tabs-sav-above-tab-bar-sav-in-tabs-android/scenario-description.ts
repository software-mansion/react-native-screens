import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Tabs - SafeAreaView above the tab bar (Android)',
  key: 'test-sav-tabs-sav-above-tab-bar-sav-in-tabs-android',
  details:
    'Tests the bottom inset a SafeAreaView applies on a tab screen: the ' +
    'height of the visible part of the tab bar, also while the tab bar ' +
    'moves out of the screen on a scroll.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
