import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Subviews (iOS)',
  key: 'test-stack-subviews-ios',
  details: 'Tests header config and subview customization.',
  platforms: ['ios'],
  devices: ['iphone', 'ipad'],
  osVersions: {
    // Some expected results differ on iOS 18 ("on iOS 18" / "on iOS 26+"
    // checkboxes), so iOS 18 is checked next to the newest release.
    iphone: { createdOn: ['iOS 26.4'], testOn: ['iOS 18', 'latest'] },
    ipad: { createdOn: ['iOS 26.4'], testOn: ['latest'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Not automated. Every step is verified visually against the Dev Tools element-inspector overlay, which Detox cannot access, so the checks stay manual.',
  smokeTest: false,
};
