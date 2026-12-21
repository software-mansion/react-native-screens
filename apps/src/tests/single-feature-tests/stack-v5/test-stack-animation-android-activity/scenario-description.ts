import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Animation Android Activity',
  key: 'test-stack-animation-android-activity',
  details:
    'Test the androidActivity preset, also with a duration and an easing: both screens slide a short distance and only the pushed or popped one fades, also under the back gesture; on Android below API 33 both zoom',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 18.6', 'iOS 27.3'], testOn: ['iOS 27.3'] },
    'android-phone': {
      createdOn: ['API Level 37', 'API Level 31'],
      testOn: ['API Level 37', 'API Level 30'],
    },
  },
  deviceSetup: {
    iphone:
      'System animations on (Settings → Accessibility → Motion → Reduce Motion is off).',
    'android-phone':
      'Gesture navigation enabled. System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackAnimationAndroidActivity` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack). API 34 or newer for all groups except "Below API 33", which needs a second device on API 32 or older.',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The travel distance, the scale and the opacity during a transition and the interactive back gesture are not assertable with Detox.',
  smokeTest: false,
};
