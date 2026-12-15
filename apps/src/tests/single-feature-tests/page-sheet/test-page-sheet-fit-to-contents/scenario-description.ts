import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Fit To Contents',
  key: 'test-page-sheet-fit-to-contents',
  details:
    'detents="fitToContents": the sheet wraps its content and follows dynamic content height and grabber visibility changes.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'ipad', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 26.1'], testOn: ['latest'] },
    ipad: { createdOn: ['iOS 26.1'], testOn: ['latest'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes).',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
