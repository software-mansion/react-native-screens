import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Back Gesture Animation',
  key: 'test-stack-back-gesture-animation',
  details:
    'Test that the back gesture plays the pop of `backGestureAnimation` while every other pop plays `animation`, and that an unset value follows `animation`',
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
      'Gesture navigation enabled. System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackBackGestureAnimation` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The interactive back gesture and the shape of a transition are not assertable with Detox.',
  smokeTest: false,
};
