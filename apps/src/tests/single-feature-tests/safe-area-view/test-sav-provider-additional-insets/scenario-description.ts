import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaProvider additionalSafeAreaInsets',
  key: 'test-sav-provider-additional-insets',
  details:
    'Tests that a SafeAreaView inside a SafeAreaProvider gets the insets ' +
    'from additionalSafeAreaInsets, combined with the insets of the ' +
    'provider as additionalSafeAreaInsetsMode sets for each edge.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  deviceSetup: {
    'android-phone':
      '3-button navigation for the Landscape section. Auto-rotate enabled.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
