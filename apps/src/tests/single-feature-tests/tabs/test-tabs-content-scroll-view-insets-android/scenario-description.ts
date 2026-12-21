import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Content scroll view insets (Android)',
  key: 'test-tabs-content-scroll-view-insets-android',
  details:
    'Tests the insets a tab sets on its content scroll view: below the ' +
    'status bar, above a shown and a hidden tab bar, and with ' +
    'android.automaticallyAdjustsContentScrollViewInsets set to false.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
