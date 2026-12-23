import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView providerId in a scroll view',
  key: 'test-sav-provider-id-scroll',
  details:
    'Tests that a SafeAreaView with providerId in the content of a ' +
    'scroll view gets the insets for its position in that content, and ' +
    'that the scroll offset does not change them.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
