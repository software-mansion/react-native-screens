import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView follows the stack header (iOS)',
  key: 'test-sav-stack-sav-follows-header-sav-in-stack-ios',
  details:
    'Tests the top inset a SafeAreaView applies on a Stack v5 screen with a ' +
    'small header and with a large title, without a list and with a list ' +
    'that the header follows while it is scrolled.',
  platforms: ['ios'],
  devices: ['iphone', 'iphone-duo'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 27.2'],
      testOn: ['iOS 27.2'],
    },
    'iphone-duo': {
      createdOn: ['iOS 27.2'],
      testOn: ['iOS 27.2'],
    },
  },
  deviceSetup: {
    'iphone-duo': 'Closed in portrait at launch.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
