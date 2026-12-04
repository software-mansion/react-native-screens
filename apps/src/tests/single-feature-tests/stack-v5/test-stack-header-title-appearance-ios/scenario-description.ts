import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Title Appearance (iOS)',
  key: 'test-stack-header-title-appearance-ios',
  details:
    'Tests title/large title/subtitle appearance via standardAppearance and scrollEdgeAppearance. Subtitle appearance applies to both regular and large subtitle as well.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: { createdOn: ['iOS 26.0'], testOn: ['iOS 26.0'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Argent screenshot test covers steps 1-7 on iPhone 17 (iOS 27.0) only, so iOS 26.0 needs a manual run.',
  smokeTest: false,
};
