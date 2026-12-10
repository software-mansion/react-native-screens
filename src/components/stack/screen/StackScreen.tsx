import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import StackScreenNativeComponent from '../../../fabric/stack/StackScreenNativeComponent';
import type { NativeEventHandler } from '../../shared/types';
import type {
  OnDismissEventPayload,
  StackScreenProps,
} from './StackScreen.types';
import { useRenderDebugInfo } from '../../../private';
import SplitColumnMarkerContext from '../../split/SplitColumnMarkerContext';
import { useSafeAreaProviderId } from '../../safe-area/useSafeAreaProviderId';

function StackScreen({
  children,
  // Control
  activityMode,
  screenKey,
  safeAreaProviderId,
  // Events
  onWillAppear,
  onWillDisappear,
  onDidAppear,
  onDidDisappear,
  onDismiss,
  onNativeDismiss,
  onNativeDismissPrevented,
  // Configuration
  preventNativeDismiss,
  animation,
  replaceAnimation,
  // Platform-specific
  android,
}: StackScreenProps) {
  const onDismissWrapper = React.useCallback<
    NativeEventHandler<OnDismissEventPayload>
  >(
    event => {
      if (event.nativeEvent.isNativeDismiss) {
        onNativeDismiss?.(screenKey);
      } else {
        onDismiss?.(screenKey);
      }
    },
    [onDismiss, onNativeDismiss, screenKey],
  );

  const componentRef = useRenderDebugInfo(
    React.useMemo(() => `StackScreen (${screenKey})`, [screenKey]),
  );

  const isSplitColumnContent =
    React.useContext(SplitColumnMarkerContext) && Platform.OS === 'ios';

  const initialSafeAreaProviderId = useSafeAreaProviderId(safeAreaProviderId);

  return (
    <StackScreenNativeComponent
      // @ts-ignore - debug only
      ref={componentRef}
      style={StyleSheet.absoluteFill}
      // Control
      activityMode={activityMode}
      screenKey={screenKey}
      safeAreaProviderId={initialSafeAreaProviderId}
      // Events
      onWillAppear={onWillAppear}
      onDidAppear={onDidAppear}
      onWillDisappear={onWillDisappear}
      onDidDisappear={onDidDisappear}
      onDismiss={onDismissWrapper}
      onNativeDismissPrevented={onNativeDismissPrevented}
      // Configuration
      preventNativeDismiss={preventNativeDismiss}
      animation={animation}
      replaceAnimation={replaceAnimation}
      reportsFrameToShadowTree={isSplitColumnContent}
      // Android-specific
      automaticallyAdjustsContentScrollViewInsets={
        android?.automaticallyAdjustsContentScrollViewInsets
      }>
      <SplitColumnMarkerContext.Provider value={false}>
        {children}
      </SplitColumnMarkerContext.Provider>
    </StackScreenNativeComponent>
  );
}

export default StackScreen;
