import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Preferred Placement (iOS)',
  key: 'test-form-sheet-preferred-placement-ios',
  details:
    'ios.preferredPlacement moves a FormSheet, PageSheet or Modal narrower than the screen to the leading edge, center or trailing edge, before and while presented.',
  platforms: ['ios'],
  devices: ['iphone', 'iphone-duo', 'ipad'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.3'], testOn: ['iOS 27.3'] },
    'iphone-duo': { createdOn: ['iOS 27.3'], testOn: ['iOS 27.3'] },
    ipad: { createdOn: ['iOS 27.3'], testOn: ['iOS 27.3'] },
  },
  deviceSetup: {
    iphone: 'Rotation not locked.',
    'iphone-duo': 'Fully open.',
    ipad: 'App in full-screen mode (regular width and regular height size classes). Rotation not locked.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
