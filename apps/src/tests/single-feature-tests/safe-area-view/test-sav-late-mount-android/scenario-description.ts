import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView mounted late',
  key: 'test-sav-late-mount-android',
  details:
    'Tests that a SafeAreaView that is not inside a Stack v5 or Tabs ' +
    'applies the system insets, both when it is mounted with the screen and ' +
    'when it is mounted later.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  deviceSetup: {
    'android-phone': '3-button navigation.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
