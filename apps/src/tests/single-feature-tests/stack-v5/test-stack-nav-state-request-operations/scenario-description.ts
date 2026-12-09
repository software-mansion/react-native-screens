import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack navigation state request operations',
  key: 'test-stack-nav-state-request-operations',
  details:
    'Sends hand-made navStateRequests to Stack.Host for every stack operation: push, multi-push, pop, multi-pop, pop-to-root, replace, reset, replacing the root, removal from the middle and insertion below the top.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: [], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: [], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails:
    'Not automated yet. The scenario is used to check request application by hand while the navigation-state API is built.',
  smokeTest: false,
};
