import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestFormSheetBackgroundEffect from './test-form-sheet-background-effect-ios';
import TestFormSheetBase from './test-form-sheet-base';
import TestFormSheetDefaultResizeAnimation from './test-form-sheet-default-resize-animation';
import TestFormSheetDismissEvents from './test-form-sheet-dismiss-events';
import TestFormSheetEdgeAttachedCompactHeight from './test-form-sheet-edge-attached-compact-height-ios';
import TestFormSheetExpandScrollView from './test-form-sheet-expand-scroll-view-ios';
import TestFormSheetFitToContents from './test-form-sheet-fit-to-contents';
import TestFormSheetFractionalDetents from './test-form-sheet-fractional-detents';
import TestFormSheetGrabberVisible from './test-form-sheet-grabber-visible';
import TestFormSheetInitialDetentIndex from './test-form-sheet-initial-detent-index';
import TestFormSheetKeyboard from './test-form-sheet-keyboard';
import TestFormSheetLargestUndimmedDetentIndex from './test-form-sheet-largest-undimmed-detent-index-ios';
import TestFormSheetLifecycleEvents from './test-form-sheet-lifecycle-events';
import TestFormSheetNativeContainerStyle from './test-form-sheet-native-container-style';
import TestFormSheetOnDetentChanged from './test-form-sheet-on-detent-changed';
import TestFormSheetOrientationChange from './test-form-sheet-orientation-change';
import TestFormSheetPreferredContentSize from './test-form-sheet-preferred-content-size-ios';
import TestFormSheetPreferredCornerRadius from './test-form-sheet-preferred-corner-radius';
import TestFormSheetPreferredPlacement from './test-form-sheet-preferred-placement-ios';
import TestFormSheetPresentationState from './test-form-sheet-presentation-state';
import TestFormSheetPreventNativeDismiss from './test-form-sheet-prevent-native-dismiss';
import TestFormSheetScrollStopsAtTop from './test-form-sheet-scroll-stops-at-top';
import TestFormSheetSourceView from './test-form-sheet-source-view-ios';
import TestFormSheetStacking from './test-form-sheet-stacking';

// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestFormSheetBackgroundEffect } from './test-form-sheet-background-effect-ios';
export { default as TestFormSheetBase } from './test-form-sheet-base';
export { default as TestFormSheetDefaultResizeAnimation } from './test-form-sheet-default-resize-animation';
export { default as TestFormSheetDismissEvents } from './test-form-sheet-dismiss-events';
export { default as TestFormSheetEdgeAttachedCompactHeight } from './test-form-sheet-edge-attached-compact-height-ios';
export { default as TestFormSheetExpandScrollView } from './test-form-sheet-expand-scroll-view-ios';
export { default as TestFormSheetFitToContents } from './test-form-sheet-fit-to-contents';
export { default as TestFormSheetFractionalDetents } from './test-form-sheet-fractional-detents';
export { default as TestFormSheetGrabberVisible } from './test-form-sheet-grabber-visible';
export { default as TestFormSheetInitialDetentIndex } from './test-form-sheet-initial-detent-index';
export { default as TestFormSheetKeyboard } from './test-form-sheet-keyboard';
export { default as TestFormSheetLargestUndimmedDetentIndex } from './test-form-sheet-largest-undimmed-detent-index-ios';
export { default as TestFormSheetLifecycleEvents } from './test-form-sheet-lifecycle-events';
export { default as TestFormSheetNativeContainerStyle } from './test-form-sheet-native-container-style';
export { default as TestFormSheetOnDetentChanged } from './test-form-sheet-on-detent-changed';
export { default as TestFormSheetOrientationChange } from './test-form-sheet-orientation-change';
export { default as TestFormSheetPreferredContentSize } from './test-form-sheet-preferred-content-size-ios';
export { default as TestFormSheetPreferredCornerRadius } from './test-form-sheet-preferred-corner-radius';
export { default as TestFormSheetPreferredPlacement } from './test-form-sheet-preferred-placement-ios';
export { default as TestFormSheetPresentationState } from './test-form-sheet-presentation-state';
export { default as TestFormSheetPreventNativeDismiss } from './test-form-sheet-prevent-native-dismiss';
export { default as TestFormSheetScrollStopsAtTop } from './test-form-sheet-scroll-stops-at-top';
export { default as TestFormSheetSourceView } from './test-form-sheet-source-view-ios';
export { default as TestFormSheetStacking } from './test-form-sheet-stacking';

const scenarios = {
  TestFormSheetBackgroundEffect,
  TestFormSheetBase,
  TestFormSheetDefaultResizeAnimation,
  TestFormSheetDismissEvents,
  TestFormSheetEdgeAttachedCompactHeight,
  TestFormSheetExpandScrollView,
  TestFormSheetFitToContents,
  TestFormSheetFractionalDetents,
  TestFormSheetGrabberVisible,
  TestFormSheetInitialDetentIndex,
  TestFormSheetKeyboard,
  TestFormSheetLargestUndimmedDetentIndex,
  TestFormSheetLifecycleEvents,
  TestFormSheetNativeContainerStyle,
  TestFormSheetOnDetentChanged,
  TestFormSheetOrientationChange,
  TestFormSheetPreferredContentSize,
  TestFormSheetPreferredCornerRadius,
  TestFormSheetPreferredPlacement,
  TestFormSheetPresentationState,
  TestFormSheetPreventNativeDismiss,
  TestFormSheetScrollStopsAtTop,
  TestFormSheetSourceView,
  TestFormSheetStacking,
};

const FormSheetScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'FormSheet',
  details: 'Single feature tests for FormSheet',
  scenarios,
};

export default FormSheetScenarioGroup;
