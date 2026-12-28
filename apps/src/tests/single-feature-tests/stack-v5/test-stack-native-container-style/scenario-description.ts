import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Stack Native Container Style',
  key: 'test-stack-native-container-style',
  details:
    'Validates the backgroundColor of nativeContainerStyle on Stack.Host: set, change, unset, push and pop.',
  platforms: ['android', 'ios'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 27.3'],
      testOn: ['iOS 27.3'],
    },
    'android-phone': { createdOn: ['API Level 37'], testOn: ['API Level 37'] },
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'No step is automated. For manual testing perform all steps. Detox cannot read the background color of a native view.',
  smokeTest: false,
};
