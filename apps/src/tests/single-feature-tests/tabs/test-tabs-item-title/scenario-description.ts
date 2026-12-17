import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Item Title',
  key: 'test-tabs-item-title',
  details:
    'Exercises tab bar item title props: title, font color, font family, font size (small/large on' +
    ' Android, single size on iOS), font style, font weight, and (iOS only)' +
    ' position adjustment and tint override.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5'],
      testOn: ['iOS 18.6', 'iOS 26.5'],
    },
    'android-phone': {
      createdOn: ['API Level 36'],
      testOn: ['API Level 36'],
    },
  },
  deviceSetup: {
    iphone:
      'Portrait orientation; it is the primary verification surface (stacked layout).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Argent screenshot tests run on iPhone 17 (iOS 27.0) and Pixel 7 (API 34). The iOS 18 vs 26 differences (no long-title truncation on iOS 18, no normal-state title color on iOS 26) need a manual run on iOS 18.6 and iOS 26.5.',
  smokeTest: false,
};
