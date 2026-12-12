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
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Argent screenshot tests run on Pixel 7 (API 34) only. Material default text appearances can differ between API levels, so API Level 36 needs a manual run.',
  smokeTest: false,
};
