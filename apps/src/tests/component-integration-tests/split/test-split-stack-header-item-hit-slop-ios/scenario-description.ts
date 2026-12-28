import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Split stack header item hit slop',
  key: 'test-split-stack-header-item-hit-slop-ios',
  details:
    'A header item with a hit slop, in a stack integrated with a Split.Column and in a nested one.',
  platforms: ['ios'],
  devices: ['ipad', 'iphone-duo'],
  osVersions: {
    ipad: { createdOn: ['iOS 18.6', 'iOS 27.2'], testOn: ['iOS 18', 'latest'] },
    'iphone-duo': { createdOn: ['iOS 27.2'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'Landscape, full screen, so that both columns are visible.',
    'iphone-duo':
      'Open in landscape at launch. Postures: open landscape, closed portrait; close and open with the screen shown.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
