import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Leading Subview',
  key: 'test-stack-header-leading-subview-android',
  details:
    'Test that the leading subview of the small header sits before the title ' +
    'and stays there through title, width, centering and direction changes',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': {
      createdOn: ['API Level 36'],
      testOn: ['API Level 36'],
    },
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails:
    'The leading subview and title bounds are readable with Detox; not implemented yet.',
  smokeTest: false,
};
