import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Back Gesture Animation',
  key: 'test-stack-back-gesture-animation',
  details:
    'Test that the back gesture plays the pop of `backGestureAnimation` while every other pop plays `animation`, that an unset value follows `animation`, and that `backGestureEasing` shapes only the gesture and overrides the easing of a preset',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 27.2'],
      testOn: ['iOS 18.6', 'iOS 27.2'],
    },
    'android-phone': {
      createdOn: ['API Level 37'],
      testOn: ['API Level 37'],
    },
  },
  deviceSetup: {
    iphone:
      'System animations on (Settings → Accessibility → Motion → Reduce Motion is off).',
    'android-phone':
      'Gesture navigation enabled. System animations on (Settings → Accessibility → Color and motion → Remove animations is off). Run the screen directly: in `apps/App.tsx` import and render `TestStackBackGestureAnimation` as the root component instead of `Example` (opened through the in-app menu, system back leaves the screen instead of popping the stack).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. The interactive back gesture and the shape of a transition are not assertable with Detox.',
  smokeTest: false,
};
