import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Item Icon',
  key: 'test-tabs-item-icon',
  details:
    'Exercises tab bar item icon props: iOS icon types (sfSymbol, imageSource' +
    ' incl. asset catalog images) with tabBarItemIconColor overrides; Android' +
    ' tabBarItemIconColor in normal, selected and focused states.',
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
    'android-phone':
      'Portrait orientation; it is the primary verification surface (stacked layout).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Argent screenshot tests run on iPhone 17 (iOS 27.0) and Pixel 7 (API 34). The iOS 18 vs 26 differences (unselected icon color, selected title color, unselected Image icon color) need a manual run on iOS 18.6 and iOS 26.5.',
  smokeTest: false,
};
