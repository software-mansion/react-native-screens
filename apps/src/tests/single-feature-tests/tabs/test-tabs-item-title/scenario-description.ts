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
    // Expected results differ between iOS 18 and iOS 26+, so iOS 18 is checked
    // next to the newest release.
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5'],
      testOn: ['iOS 18', 'latest'],
    },
    'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
  },
  deviceSetup: {
    iphone:
      'Portrait orientation; it is the primary verification surface (stacked layout).',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'The Argent screenshot test runs on iPhone and Android phone. Not covered: the focused title color on Android, which needs hardware keyboard focus.',
  smokeTest: false,
};
