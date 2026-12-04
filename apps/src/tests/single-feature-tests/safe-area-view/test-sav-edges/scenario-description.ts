import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'SafeAreaView edges: modes, own padding and direction',
  key: 'test-sav-edges',
  details:
    "A SafeAreaView combines the inset of each edge with the view's own padding: it adds the two or takes the larger one, on the side the layout direction puts start and end.",
  platforms: ['ios', 'android'],
  devices: ['iphone', 'android-phone'],
  osVersions: {
    iphone: { createdOn: ['iOS 27.2'], testOn: ['iOS 27.2'] },
    'android-phone': {
      createdOn: ['API Level 36'],
      testOn: ['API Level 36'],
    },
  },
  deviceSetup: {
    'android-phone':
      '3-button navigation for the Landscape section. Auto-rotate enabled.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
