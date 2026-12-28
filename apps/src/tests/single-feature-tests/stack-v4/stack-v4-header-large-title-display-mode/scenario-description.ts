import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Header Large Title Display Mode',
  key: 'stack-v4-header-large-title-display-mode',
  details:
    'Tests Stack v4 largeTitleDisplayMode: the large title in a separate row (always) or in the row of the header items (inline), runtime changes, collapse on scroll and a pushed screen.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 26.5', 'iOS 27.0'],
      testOn: ['iOS 26.5', 'iOS 27.0'],
    },
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails:
    'The modes differ only in where the title is drawn, which needs screenshot comparison. It is not set up for this scenario yet.',
  smokeTest: false,
};
