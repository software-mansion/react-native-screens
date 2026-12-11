import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tabs Animation',
  key: 'test-tabs-animation-ios',
  details:
    'Test animation prop on TabsScreen (iOS) - disable the system tab switch transition for transparent tab screens over a shared background',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    // The system cross-fade the scenario relies on is played on iOS 18 and 26
    // but not on iOS 27 (see Note): run on iOS 26 only.
    iphone: { createdOn: ['iOS 26'], testOn: ['iOS 26'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Not automated. Verification requires observing the tab switch transition, which is not reliably detectable by Detox snapshot or view-hierarchy testing.',
  smokeTest: false,
};
