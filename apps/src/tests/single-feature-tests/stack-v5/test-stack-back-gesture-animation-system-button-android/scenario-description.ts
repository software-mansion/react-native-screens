import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Back Gesture Animation System Button (Android)',
  key: 'test-stack-back-gesture-animation-system-button-android',
  details:
    'Test that a tap on the system back button plays the pop of `animation`, while holding it plays the pop of `backGestureAnimation`, cancelled by moving the finger off the button, and that only the held button follows `backGestureEasing`',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': {
      createdOn: ['API Level 36', 'API Level 37'],
      testOn: ['API Level 37'],
    },
  },
  deviceSetup: {
    'android-phone':
      '3-button navigation enabled (Settings → System → Navigation mode). System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackBackGestureAnimationSystemButtonAndroid` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. Holding the system back button and the shape of a transition are not assertable with Detox.',
  smokeTest: false,
};
