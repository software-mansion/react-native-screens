import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView below an inline header (Android)',
  key: 'test-sav-stack-sav-below-inline-header-sav-in-stack-android',
  details:
    'Tests the top and bottom insets a SafeAreaView applies on a Stack v5 ' +
    'screen below an inline header, small and large, without a list and ' +
    'with a list that collapses the large header while it is scrolled, ' +
    'with the stack inside Tabs and with the bottom SafeAreaView above the ' +
    'bottom of the content.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
