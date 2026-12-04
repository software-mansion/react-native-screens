import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView insets for its position',
  key: 'test-sav-position-android',
  details:
    'Tests that a SafeAreaView applies only the part of an inset that ' +
    'overlaps it, for the insets of the window and of a tab bar, that the ' +
    'applied insets follow a position set by the layout and that a ' +
    'transform does not change them.',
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
