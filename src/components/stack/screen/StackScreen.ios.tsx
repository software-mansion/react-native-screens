import React from 'react';
import { StyleSheet } from 'react-native';
import StackScreenIOSNativeComponent from '../../../fabric/stack/StackScreenIOSNativeComponent';
import type { StackScreenProps } from './StackScreen.types';
import { useStackScreen } from './useStackScreen';
import SplitColumnMarkerContext from '../../split/SplitColumnMarkerContext';

function StackScreen({
  children,
  // Control
  activityMode,
  screenKey,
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
  backGestureAnimation,
  backGestureEasing,
  replaceAnimation,
  // Platform-specific
  ios,
}: StackScreenProps) {
  const {
    componentRef,
    onDismissWrapper,
    nativeAnimation,
    nativeBackGestureAnimation,
  } = useStackScreen({
    screenKey,
    onDismiss,
    onNativeDismiss,
    animation,
    backGestureAnimation,
  });

  const isSplitColumnContent = React.useContext(SplitColumnMarkerContext);

  return (
    <StackScreenIOSNativeComponent
      // @ts-ignore - debug only
      ref={componentRef}
      style={styles.screen}
      // Control
      activityMode={activityMode}
      screenKey={screenKey}
      // Events
      onWillAppear={onWillAppear}
      onDidAppear={onDidAppear}
      onWillDisappear={onWillDisappear}
      onDidDisappear={onDidDisappear}
      onDismiss={onDismissWrapper}
      onNativeDismissPrevented={onNativeDismissPrevented}
      // Configuration
      preventNativeDismiss={preventNativeDismiss}
      animation={nativeAnimation}
      backGestureAnimation={nativeBackGestureAnimation}
      backGestureEasing={backGestureEasing}
      replaceAnimation={replaceAnimation}
      // Platform-specific
      backGestureEnabled={ios?.backGestureEnabled}
      fullScreenBackGestureEnabled={ios?.fullScreenBackGestureEnabled}
      reportsFrameToShadowTree={isSplitColumnContent}>
      <SplitColumnMarkerContext.Provider value={false}>
        {children}
      </SplitColumnMarkerContext.Provider>
    </StackScreenIOSNativeComponent>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    // Stack animations round the screen with the curve UIKit uses for its own
    // cards. React Native rewrites the layer's corner curve on layout, and the
    // curve cannot be animated. A transition ends with no clipping and no corner
    // radius, so this style must not set `overflow` or `borderRadius`.
    borderCurve: 'continuous',
  },
});

export default StackScreen;
