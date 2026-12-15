import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestSavEdges from './test-sav-edges';
import TestSavNested from './test-sav-nested';
import TestSavLateMountAndroid from './test-sav-late-mount-android';
import TestSavOnInsetsChange from './test-sav-on-insets-change';
import TestSavPosition from './test-sav-position';
import TestSavProviderAdditionalInsets from './test-sav-provider-additional-insets';
import TestSavProviderId from './test-sav-provider-id';
import TestSavProviderIdOverflow from './test-sav-provider-id-overflow';
import TestSavProviderIdScroll from './test-sav-provider-id-scroll';
import TestSavProviderIdInsetsChange from './test-sav-provider-id-insets-change';
import TestSavProviderIdPropChange from './test-sav-provider-id-prop-change';
import TestSavWithoutProvider from './test-sav-without-provider';

// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestSavEdges } from './test-sav-edges';
export { default as TestSavNested } from './test-sav-nested';
export { default as TestSavLateMountAndroid } from './test-sav-late-mount-android';
export { default as TestSavOnInsetsChange } from './test-sav-on-insets-change';
export { default as TestSavPosition } from './test-sav-position';
export { default as TestSavProviderAdditionalInsets } from './test-sav-provider-additional-insets';
export { default as TestSavProviderId } from './test-sav-provider-id';
export { default as TestSavProviderIdOverflow } from './test-sav-provider-id-overflow';
export { default as TestSavProviderIdScroll } from './test-sav-provider-id-scroll';
export { default as TestSavProviderIdInsetsChange } from './test-sav-provider-id-insets-change';
export { default as TestSavProviderIdPropChange } from './test-sav-provider-id-prop-change';
export { default as TestSavWithoutProvider } from './test-sav-without-provider';

const scenarios = {
  TestSavEdges,
  TestSavNested,
  TestSavLateMountAndroid,
  TestSavOnInsetsChange,
  TestSavPosition,
  TestSavProviderAdditionalInsets,
  TestSavProviderId,
  TestSavProviderIdOverflow,
  TestSavProviderIdScroll,
  TestSavProviderIdInsetsChange,
  TestSavProviderIdPropChange,
  TestSavWithoutProvider,
};

const SafeAreaViewScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'SafeAreaView',
  details: 'Single feature tests for SafeAreaView',
  scenarios,
};

export default SafeAreaViewScenarioGroup;
