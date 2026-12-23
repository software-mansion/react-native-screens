import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Swipe While Settling Back',
  key: 'test-stack-swipe-while-settling-back-ios',
  details:
    'Test a back swipe that starts while a short-released back swipe ' +
    'settles back: from iOS 26 it continues the screen from where it is',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 27.2'],
      testOn: ['iOS 18.6', 'iOS 27.2'],
    },
  },
  deviceSetup: {
    iphone:
      'On a simulator, turn on Device > Slow Animations. On a device, no setup is needed.',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. A swipe that starts while a released swipe settles is not available in Detox.',
  smokeTest: false,
};
