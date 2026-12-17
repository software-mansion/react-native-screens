import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView in nested Tabs (Android)',
  key: 'test-sav-stack-sav-in-nested-tabs-sav-in-stack-android',
  details:
    'Tests the top and bottom insets a SafeAreaView applies on a tab screen ' +
    'of Tabs that is nested in a screen of a Stack v5, with an overlay and ' +
    'an inline header, and with a hidden tab bar.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
