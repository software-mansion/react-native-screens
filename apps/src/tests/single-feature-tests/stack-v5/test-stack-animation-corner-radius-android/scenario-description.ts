import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Animation Corner Radius',
  key: 'test-stack-animation-corner-radius-android',
  details:
    "Test the cornerRadius of a Stack.Screen's custom motion: a number or the " +
    "system's radius held for the whole transition, on the app bar and the dim " +
    'scrim too, under the predictive back gesture, and the fallback to default ' +
    'for an invalid value',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  deviceSetup: {
    'android-phone':
      'Gesture navigation enabled. System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackAnimationCornerRadiusAndroid` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack). API 34 or newer.',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The shape of the corners during a transition and the predictive back gesture are not assertable with Detox.',
  smokeTest: false,
};
