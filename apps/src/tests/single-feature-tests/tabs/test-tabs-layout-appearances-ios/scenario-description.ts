import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Layout Appearances (iOS)',
  key: 'test-tabs-layout-appearances-ios',
  details:
    'Verifies tab item font styles and colors across all layout appearances. Visual changes are used to confirm responsive layout shifts during device rotation.',
  platforms: ['ios'],
  devices: ['iphone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5'],
      testOn: ['iOS 18.6', 'iOS 26.5'],
    },
  },
  deviceSetup: {
    iphone:
      'Portrait on any iPhone for stacked; landscape on an iPhone Pro (non-Max) for compactInline; landscape on an iPhone Pro Max for inline (iOS 18 and lower only; on iOS 26 it also uses compactInline).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Argent screenshot test on iPhone 17 (iOS 27.0) covers stacked mode, compactInline mode and rotating between them. Manual: the iOS 18 only inline sections (iPhone Pro Max), the darker unselected title colors on iOS 18.6, and a run on iOS 26.5.',
  smokeTest: false,
};
