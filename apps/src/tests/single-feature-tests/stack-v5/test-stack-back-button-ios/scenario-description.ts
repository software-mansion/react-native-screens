import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Back Button (iOS)',
  key: 'test-stack-back-button-ios',
  details:
    'Tests back button configuration, layout with respect to changing widths of elements in header, ' +
    'and toggling the long press navigation history menu. Back button props are configured on the screen ' +
    'that renders the back button, but the native configuration is performed on the screen below.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    // Separate iOS 18 and iOS 26+ subsections, so iOS 18 is checked next to the
    // newest release.
    iphone: { createdOn: ['iOS 26.4'], testOn: ['iOS 18', 'latest'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
