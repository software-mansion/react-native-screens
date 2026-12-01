import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Item Axis Behavior (iOS)',
  key: 'test-stack-header-item-axis-behavior-ios',
  details:
    'On iPhone Duo, the axisBehavior of a custom and of a button header item decides whether the item is placed in the horizontal or in the vertical bar, also after the device is unfolded and closed.',
  platforms: ['ios'],
  devices: ['iphone-duo'],
  osVersions: {
    'iphone-duo': { createdOn: ['iOS 27.1', 'iOS 27.3'], testOn: ['iOS 27.1'] },
  },
  deviceSetup: {
    'iphone-duo':
      'Closed in portrait at launch. Postures: closed portrait, open; unfold and close with the screen shown.',
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails: 'iPhone Duo is manual-only.',
  smokeTest: false,
};
