import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Item Expanded Active Indicator Padding',
  key: 'test-tabs-item-expanded-active-indicator-padding-android',
  details:
    'Verifies that the Android expanded active indicator padding props ' +
    'change the space between the pill and the icon and label of a tab ' +
    'while its icon sits next to the label, immediately and across rotation ' +
    'and tab changes.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': {
      createdOn: ['API Level 31', 'API Level 36'],
      testOn: ['API Level 36'],
    },
  },
  deviceSetup: {
    'android-phone':
      'A phone whose window is narrower than 600dp in portrait and at least 600dp wide in landscape (for example a Pixel phone). Auto-rotate on, default font size and display size. Start in portrait.',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. Pill size and position are not readable with Detox.',
  smokeTest: false,
};
