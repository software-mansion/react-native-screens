import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView providerId changed on a mounted view',
  key: 'test-sav-provider-id-prop-change',
  details:
    'Tests that a change of providerId moves a SafeAreaView to the ' +
    'other provider and keeps the view and its children mounted.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
