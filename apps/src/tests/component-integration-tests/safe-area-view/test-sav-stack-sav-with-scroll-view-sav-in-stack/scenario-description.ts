import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView above and inside a ScrollView',
  key: 'test-sav-stack-sav-with-scroll-view-sav-in-stack',
  details:
    'Tests that each inset is applied once when a SafeAreaView is above or ' +
    'inside the content scroll view of a Stack v5 screen.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
