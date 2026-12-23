import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Animation Edge Extension (Android)',
  key: 'test-stack-animation-edge-extension-android',
  details:
    'Test that the strip beside a sliding screen is filled with the colors of that screen: push, pop, a held back gesture, right-to-left and a stack in a smaller area',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': {
      createdOn: ['API Level 37', 'API Level 33'],
      testOn: ['API Level 37'],
    },
  },
  deviceSetup: {
    'android-phone':
      'API 34 or newer for "Held back gesture", API 33 or newer for the other groups. Gesture navigation enabled. System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackAnimationEdgeExtensionAndroid` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The colors beside a moving screen and the interactive back gesture are not assertable with Detox.',
  smokeTest: false,
};
