import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaProvider in Tabs - bar above the tab bar',
  key: 'test-sav-tabs-provider-additional-insets-provider-in-tabs',
  details:
    'Tests that the content of a tab screen ends above the tab bar and above ' +
    'a bar of the screen, when a SafeAreaProvider inside the screen adds the ' +
    'height of that bar with additionalSafeAreaInsets.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
