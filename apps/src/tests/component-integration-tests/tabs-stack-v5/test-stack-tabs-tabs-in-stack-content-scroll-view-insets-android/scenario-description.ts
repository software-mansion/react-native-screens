import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tabs in Stack - content scroll view insets (Android)',
  key: 'test-stack-tabs-tabs-in-stack-content-scroll-view-insets-android',
  details:
    'Tests the insets of a list in Tabs nested in a Stack screen: below an ' +
    'overlay, an inline and a large header of the Stack, and above the tab bar.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
