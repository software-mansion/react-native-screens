import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'More navigation controller',
  key: 'test-tabs-more-navigation-controller-ios',
  details: 'Test navigation and interactions with "More Navigation Controller"',
  platforms: ['ios'],
  devices: ['iphone', 'ipad'],
  osVersions: {
    iphone: { createdOn: ['iOS 18.6', 'iOS 26.2'], testOn: ['latest'] },
    // On iOS 18 the More tab needs a Split View instead of a window resize (see
    // Note), so iOS 18 is checked next to the newest release.
    ipad: { createdOn: ['iOS 18.6', 'iOS 26.2'], testOn: ['iOS 18', 'latest'] },
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails: 'Ongoing research.',
  smokeTest: false,
};
