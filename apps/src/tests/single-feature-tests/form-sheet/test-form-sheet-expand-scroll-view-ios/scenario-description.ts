import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Expand On Scroll To Edge (iOS)',
  key: 'test-form-sheet-expand-scroll-view-ios',
  details:
    'prefersScrollingExpandsWhenScrolledToEdge with a nested ScrollView: does scrolling expand the sheet.',
  platforms: ['ios'],
  devices: ['iphone', 'ipad'],
  osVersions: {
    iphone: { createdOn: ['iOS 18', 'iOS 26'], testOn: ['latest'] },
    ipad: { createdOn: ['iOS 26'], testOn: ['latest'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes).',
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails: 'Planned, but will be implemented separately.',
  smokeTest: false,
};
