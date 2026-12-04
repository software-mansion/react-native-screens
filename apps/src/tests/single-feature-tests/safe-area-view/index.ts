import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestSavMode from './test-sav-mode';
import TestSavEdges from './test-sav-edges';
import TestSavNested from './test-sav-nested';
import TestSavLateMountAndroid from './test-sav-late-mount-android';
import TestSavPositionAndroid from './test-sav-position-android';

// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestSavMode } from './test-sav-mode';
export { default as TestSavEdges } from './test-sav-edges';
export { default as TestSavNested } from './test-sav-nested';
export { default as TestSavLateMountAndroid } from './test-sav-late-mount-android';
export { default as TestSavPositionAndroid } from './test-sav-position-android';

const scenarios = {
  TestSavMode,
  TestSavEdges,
  TestSavNested,
  TestSavLateMountAndroid,
  TestSavPositionAndroid,
};

const SafeAreaViewScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'SafeAreaView',
  details: 'Single feature tests for SafeAreaView',
  scenarios,
};

export default SafeAreaViewScenarioGroup;
