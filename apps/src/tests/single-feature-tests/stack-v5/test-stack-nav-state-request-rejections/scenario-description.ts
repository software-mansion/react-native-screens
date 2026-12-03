import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack navigation state request rejections',
  key: 'test-stack-nav-state-request-rejections',
  details:
    'Sends hand-made navStateRequests to Stack.Host and checks how each one is evaluated: every rejection reason, the initial request and requestId handling.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  e2eCoverage: 'tbd',
  e2eCoverageDetails:
    'Not automated yet. The scenario is used to check request evaluation by hand while the navigation-state API is built.',
  smokeTest: false,
};
