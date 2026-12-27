import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView in a nested stack (Android)',
  key: 'test-sav-stack-sav-in-nested-stack-sav-in-stack-android',
  details:
    'Tests the top inset a SafeAreaView applies on a screen of a Stack v5 ' +
    'that is nested in a screen of another Stack v5, with inline and ' +
    'overlay headers and with a SafeAreaView between the two stacks.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
