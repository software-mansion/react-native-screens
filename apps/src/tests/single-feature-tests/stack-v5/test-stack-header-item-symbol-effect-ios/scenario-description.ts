import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Item Symbol Effect (iOS)',
  key: 'test-stack-header-item-symbol-effect-ios',
  details:
    'The symbolEffect prop runs an SF Symbol effect on a header item until it is removed, through icon changes and navigation; triggerItemSymbolEffect plays a one-shot effect.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.3'], testOn: ['iOS 18.6', 'iOS 27.3'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
