import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Content scroll view insets (Android)',
  key: 'test-stack-content-scroll-view-insets-android',
  details:
    'Tests the insets a Stack v5 screen sets on its content scroll view: ' +
    'below an overlay header, above the navigation bar, and with ' +
    'automaticallyAdjustsContentScrollViewInsets set to false.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
