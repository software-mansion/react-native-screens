import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack host offset in its parent',
  key: 'test-stack-host-offset-android',
  details:
    'Tests that a Stack v5 fills its host when the host does not start at ' +
    'the origin of its parent: below a banner and next to a column.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
