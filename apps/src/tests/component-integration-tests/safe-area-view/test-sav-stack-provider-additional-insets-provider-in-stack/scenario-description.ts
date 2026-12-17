import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaProvider in Stack - bar below the header',
  key: 'test-sav-stack-provider-additional-insets-provider-in-stack',
  details:
    'Tests that the content of a Stack v5 screen starts below the header and ' +
    'below a bar of the screen, when a SafeAreaProvider inside the screen ' +
    'adds the height of that bar with additionalSafeAreaInsets.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
