import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'iPad Layout (PageSheet vs FormSheet)',
  key: 'test-page-sheet-ipad-layout-ios',
  details:
    'PageSheet and FormSheet with the same props side by side: on iPad the page sheet is a wide bottom-anchored card, the form sheet a centered panel; on iPhone they are identical.',
  platforms: ['ios'],
  devices: ['ipad', 'iphone'],
  osVersions: {
    // The FormSheet is close to the middle of the screen on iOS 26 and near the
    // bottom on iOS 27+ ("iOS 26:" / "iOS 27+:" in the steps).
    ipad: { createdOn: ['iOS 26.1', 'iOS 27.0'], testOn: ['iOS 26', 'latest'] },
    iphone: { createdOn: ['iOS 26.1'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes). Primary target of the scenario.',
    iphone: 'Parity check only.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
