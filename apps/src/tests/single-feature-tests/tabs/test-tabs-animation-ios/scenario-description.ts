import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tabs Animation',
  key: 'test-tabs-animation-ios',
  details:
    'Test animation prop on TabsScreen (iOS) - disable the system tab switch transition for transparent tab screens over a shared background',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    // iOS 26 plays the system cross-fade, iOS 27+ switches tabs instantly
    // ("iOS 26:" / "iOS 27+:" in the steps). iOS 18 behaves like iOS 26.
    iphone: {
      createdOn: ['iOS 26.5', 'iOS 27.0'],
      testOn: ['iOS 26', 'latest'],
    },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Not automated. Verification requires observing the tab switch transition, which is not reliably detectable by Detox snapshot or view-hierarchy testing.',
  smokeTest: false,
};
