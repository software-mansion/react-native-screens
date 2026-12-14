import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in FormSheet - SafeAreaView at each detent',
  key: 'test-sav-form-sheet-sav-at-detents-sav-in-form-sheet',
  details:
    'Tests the insets a SafeAreaView applies in a FormSheet with a ' +
    'fractional detent, with the large detent, at both detents of a sheet ' +
    'with two detents and with fitToContents.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 27.2'],
      testOn: ['iOS 27.2'],
    },
    'android-phone': {
      createdOn: ['API Level 36'],
      testOn: ['API Level 36'],
    },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
