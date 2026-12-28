import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView providerId when the insets of the provider change',
  key: 'test-sav-provider-id-insets-change',
  details:
    'Tests that a SafeAreaView with providerId follows the insets of ' +
    'the provider it names when the header or the tab bar is hidden and ' +
    'shown.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
