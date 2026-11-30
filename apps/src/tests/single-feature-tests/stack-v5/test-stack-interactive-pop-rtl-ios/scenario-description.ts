import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Interactive Pop RTL',
  key: 'test-stack-interactive-pop-rtl-ios',
  details:
    'Test that in an rtl stack the back swipe of a screen with a custom ' +
    'animation starts at the right screen edge and plays that animation',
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
