import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Mixed Stacking (PageSheet & FormSheet)',
  key: 'test-form-sheet-page-sheet-mixed-stacking',
  details:
    'PageSheet over FormSheet over PageSheet: dismissing the top, middle and bottom sheet of a mixed-style stack.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'ipad', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 26.1'], testOn: ['latest'] },
    ipad: { createdOn: ['iOS 26.1', 'iOS 27'], testOn: ['latest'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes).',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
