import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView in Stack - SafeAreaView below an overlay header (Android)',
  key: 'test-sav-stack-sav-below-overlay-header-sav-in-stack-android',
  details:
    'Tests the top inset a SafeAreaView applies on a Stack v5 screen below ' +
    'an overlay header: small, large and hidden.',
  platforms: ['android'],
  devices: ['android-phone'],
  osVersions: {
    'android-phone': { createdOn: ['API Level 36'], testOn: ['API Level 36'] },
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
