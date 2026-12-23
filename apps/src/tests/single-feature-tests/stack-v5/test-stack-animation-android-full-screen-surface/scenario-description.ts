import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Animation Android Full Screen Surface',
  key: 'test-stack-animation-android-full-screen-surface',
  details:
    'Test the androidFullScreenSurface preset: both screens scale slightly and one fades out before the other fades in',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 37'], testOn: ['API Level 37'] },
  },
  deviceSetup: {
    'android-phone':
      'System animations on (Settings → Accessibility → Color and motion → Remove animations is off).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The scale and the opacity of the screens during a transition are not assertable with Detox.',
  smokeTest: false,
};
