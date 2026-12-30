import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Override ScrollView content inset (iOS)',
  key: 'test-stack-override-scroll-view-content-inset-ios',
  details:
    'Tests overrideScrollViewContentInsetAdjustmentBehavior of a Stack v5 ' +
    'screen: not set, true and false, with a small and a large title.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
