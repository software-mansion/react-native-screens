import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Split Layout Direction',
  key: 'test-split-direction',
  details:
    'Tests how Split handles system, React Native and prop layout direction.',
  platforms: ['ios'],
  devices: ['ipad'],
  osVersions: {
    ipad: {
      createdOn: ['iOS 26.5'],
      testOn: ['iOS 18.6', 'iOS 26.5'],
    },
  },
  deviceSetup: {
    ipad: 'An RTL language (Arabic or Hebrew) available as a system language. Start with an LTR system language (e.g. English); switch to the RTL language for the System RTL sections.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
