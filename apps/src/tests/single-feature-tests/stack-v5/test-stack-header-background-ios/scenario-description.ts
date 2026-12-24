import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Header background (iOS)',
  key: 'test-stack-header-background-ios',
  details:
    'Verify backgroundColor of standardAppearance and scrollEdgeAppearance.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Not automated. Every assertion in this scenario is about rendered colors, which Detox cannot read.',
  smokeTest: false,
};
