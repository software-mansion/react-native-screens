import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView providerId and a view that sticks out of its provider',
  key: 'test-sav-provider-id-overflow',
  details:
    'Tests that a SafeAreaView with providerId gets no more than the ' +
    'insets of the provider it names, also when the view sticks out of ' +
    'that provider.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
