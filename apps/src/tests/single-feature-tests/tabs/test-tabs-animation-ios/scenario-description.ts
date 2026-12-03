import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tabs Animation',
  key: 'test-tabs-animation-ios',
  details:
    'Test animation prop on TabsScreen (iOS) - disable the system tab switch transition for transparent tab screens over a shared background',
  platforms: ['ios'],
  e2eCoverage: 'incomplete',
  smokeTest: false,
};
