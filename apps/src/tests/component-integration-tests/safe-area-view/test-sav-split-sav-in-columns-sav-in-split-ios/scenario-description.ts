import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Split - SafeAreaView in the columns (iOS)',
  key: 'test-sav-split-sav-in-columns-sav-in-split-ios',
  details:
    'Tests the insets a SafeAreaView applies in a plain column and in a ' +
    'column with a Stack of a Split, by default and with the id of its ' +
    'column as the provider.',
  platforms: ['ios'],
  devices: ['ipad', 'iphone-duo'],
  osVersions: {
    ipad: {
      createdOn: ['iOS 27.2'],
      testOn: ['iOS 27.2'],
    },
    'iphone-duo': {
      createdOn: ['iOS 27.2'],
      testOn: ['iOS 27.2'],
    },
  },
  deviceSetup: {
    ipad: 'Portrait, full screen.',
    'iphone-duo':
      'Closed in portrait at launch. Postures: closed, open and half-open, with the transitions closed → open → half-open → open → closed.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
