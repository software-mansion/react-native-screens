import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Interactive Pop',
  key: 'test-stack-interactive-pop-ios',
  details:
    'Test that the back swipe of a screen with a custom animation plays that ' +
    'animation under the finger and settles it on release',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 27.2'],
      testOn: ['iOS 18.6', 'iOS 27.2'],
    },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The edge swipe is not available in Detox.',
  smokeTest: false,
};
