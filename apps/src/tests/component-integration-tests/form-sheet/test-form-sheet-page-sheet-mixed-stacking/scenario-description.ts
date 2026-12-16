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
    // The FormSheet panel is close to the middle of the screen on iOS 26 and
    // near the bottom on iOS 27 (see Note), so iOS 26 is checked next to the
    // newest release.
    ipad: { createdOn: ['iOS 26.1', 'iOS 27.0'], testOn: ['iOS 26', 'latest'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes).',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
