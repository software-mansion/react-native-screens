import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView with no provider above it',
  key: 'test-sav-without-provider',
  details:
    'Tests that a SafeAreaView with no safe area provider above it, here in ' +
    'a full screen modal and in a page sheet, applies the insets of the ' +
    'platform.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  deviceSetup: {
    'android-phone': '3-button navigation.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
