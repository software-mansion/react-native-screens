import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView insets for its position',
  key: 'test-sav-position',
  details:
    'Tests that a SafeAreaView applies only the part of an inset that ' +
    'overlaps it, for the insets of the window and of a tab bar, and that ' +
    'the applied insets follow a position set by the layout. A transform ' +
    'changes them only on iOS.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
