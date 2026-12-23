import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Item Layout',
  key: 'test-tabs-item-layout-android',
  details:
    'Verifies that the Android tab bar item layout follows the window width ' +
    'without a relaunch and that tabBarItemIconGravity and ' +
    'tabBarItemGravity override it.',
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
    'No step is automated. For manual testing perform all steps. Icon placement, pill size and badge position are not readable with Detox.',
  smokeTest: false,
};
