import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Toolbar clips subviews (Android)',
  key: 'test-stack-header-toolbar-clips-subviews-android',
  details:
    'Verify that toolbarClipsSubviews lets the content of header subviews draw past their bounds.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': {
      createdOn: ['API Level 31', 'API Level 37'],
      testOn: ['API Level 37'],
    },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The result is visible only in pixels, which Detox does not read.',
  smokeTest: false,
};
