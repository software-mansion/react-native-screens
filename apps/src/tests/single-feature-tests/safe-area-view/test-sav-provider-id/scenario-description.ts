import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView providerId',
  key: 'test-sav-provider-id',
  details:
    'Tests that a SafeAreaView with providerId gets the insets of the ' +
    'ancestor with that safeAreaProviderId for its own position, and that ' +
    'an id that no ancestor has gives the insets of the nearest provider.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
