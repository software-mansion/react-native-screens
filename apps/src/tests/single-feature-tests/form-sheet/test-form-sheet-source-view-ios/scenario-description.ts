import type { ScenarioDescription } from '@apps/tests/shared/helpers';

export const scenarioDescription: ScenarioDescription = {
  name: 'Source View (iOS)',
  key: 'test-form-sheet-source-view-ios',
  details:
    'ios.sourceViewId centers the floating FormSheet panel (iPad, unfolded iPhone Duo) over the SheetSourceView with that id, before and during presentation, and falls back to the default placement while cleared or while the source view is unmounted, also when it mounts or unmounts while the sheet is open; a stacked sheet anchored inside the sheet below follows it.',
  platforms: ['ios'],
  devices: ['ipad', 'iphone-duo'],
  osVersions: {
    ipad: { createdOn: ['iOS 27.3'], testOn: ['iOS 27.3'] },
    'iphone-duo': { createdOn: ['iOS 27.1'], testOn: ['iOS 27.1'] },
  },
  deviceSetup: {
    ipad: 'App in full-screen mode (regular width and regular height size classes).',
    'iphone-duo': 'Open (unfolded); closed only in the iPhone Duo section.',
  },
  e2eCoverage: 'tbd',
  smokeTest: false,
};
