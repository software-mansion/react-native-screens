import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Item Appearance (iOS)',
  key: 'test-stack-header-item-appearance-ios',
  details:
    'Tests header item appearance: regular, disabled, prominent and prominent disabled items, moving items to the overflow menu, item tint color, and button / prominent button / back button text attributes configured via header appearance.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    // Expected results differ between iOS 18, iOS 26 and iOS 27, so the older
    // versions are checked next to the newest release.
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5', 'iOS 27.0'],
      testOn: ['iOS 18', 'iOS 26', 'latest'],
    },
  },
  deviceSetup: {
    iphone: 'A Pro Max model.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
