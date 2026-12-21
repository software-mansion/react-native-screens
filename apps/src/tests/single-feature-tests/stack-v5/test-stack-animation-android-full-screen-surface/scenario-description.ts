import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Animation Android Full Screen Surface',
  key: 'test-stack-animation-android-full-screen-surface',
  details:
    'Test the androidFullScreenSurface preset: both screens scale slightly and one fades out before the other fades in',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 18.6', 'iOS 27.3'], testOn: ['iOS 27.3'] },
    'android-phone': { createdOn: ['API Level 37'], testOn: ['API Level 37'] },
  },
  deviceSetup: {
    iphone:
      'System animations on (Settings → Accessibility → Motion → Reduce Motion is off).',
    'android-phone':
      'System animations on (Settings → Accessibility → Color and motion → Remove animations is off).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The scale and the opacity of the screens during a transition are not assertable with Detox.',
  smokeTest: false,
};
