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
    'The Argent test automates all steps on iPhone and Android phone. It covers Stability check step 1 only by its end state, not during rapid cycling. Check the iOS 18 results manually in step 1 of "`title` prop and long-string truncation" and of "`tabBarItemTitleFontColor` in different states".',
  smokeTest: false,
};
