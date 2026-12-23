import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Header Menu (iOS)',
  key: 'test-stack-header-menu-ios',
  details:
    'Tests header item menus and title menu: action items, toggle items, usesSingleSelection, ' +
    'nested menus, menu representation in the overflow menu, and toggle state retention ' +
    'across navigation and header item changes.',
  platforms: ['ios'],
  devices: ['iphone', 'ipad'],
  osVersions: {
    iphone: { createdOn: ['iOS 26.4'], testOn: ['iOS 26.4'] },
    ipad: { createdOn: ['iOS 26.4'], testOn: ['iOS 26.4'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Covers all manual scenario steps except the Toggle state retention and Menu representation (iOS 26) sections, which are not automated. On iOS 27 the header item "Menu 1" is only checked to exist, not to be visible.',
  smokeTest: true,
};
