import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView nested in a SafeAreaView',
  key: 'test-sav-nested',
  details:
    'A SafeAreaView leaves no inset on the edges it applied, so a SafeAreaView inside it applies each inset once.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['latest'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
  },
  deviceSetup: {
    'android-phone': '3-button navigation.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
