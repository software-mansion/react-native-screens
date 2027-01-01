import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Header Item Icon',
  key: 'stack-v4-header-item-icon',
  details:
    'Tests header bar button item icons: system and custom SF Symbols, `renderingMode` for symbols and images, asset catalog images through imageSource, and the deprecated templateSource and xcasset types.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5', 'iOS 27.0'],
      testOn: ['iOS 18.6', 'iOS 26.5', 'iOS 27.0'],
    },
  },
  e2eCoverage: 'tbd',
  e2eCoverageDetails: 'Icon colors need a visual check.',
  smokeTest: false,
};
