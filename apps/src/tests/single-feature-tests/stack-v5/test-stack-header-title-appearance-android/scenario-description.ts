import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Title Appearance (Android)',
  key: 'test-stack-header-title-appearance-android',
  details: 'Tests title/subtitle appearance.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'full',
  e2eCoverageDetails: 'Covered by Argent screenshot tests.',
  smokeTest: false,
};
