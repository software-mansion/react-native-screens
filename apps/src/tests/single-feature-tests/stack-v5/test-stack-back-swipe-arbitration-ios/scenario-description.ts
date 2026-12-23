import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Back Swipe Arbitration',
  key: 'test-stack-back-swipe-arbitration-ios',
  details:
    'Test what wins when a back swipe or a long press starts at the very left ' +
    'edge of the screen: a switch, scroll views, the back button, the header ' +
    'of a nested stack and text on the root screen, and when a swipe starts ' +
    'away from the edge of a screen with a custom animation',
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
