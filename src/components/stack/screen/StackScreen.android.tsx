import React from 'react';
import { StyleSheet } from 'react-native';
import StackScreenAndroidNativeComponent from '../../../fabric/stack/StackScreenAndroidNativeComponent';
import type { StackScreenProps } from './StackScreen.types';
import { useStackScreen } from './useStackScreen';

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

  return (
    <StackScreenAndroidNativeComponent
      // @ts-ignore - debug only
      ref={componentRef}
      style={StyleSheet.absoluteFill}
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
      replaceAnimation={replaceAnimation}>
      {children}
    </StackScreenAndroidNativeComponent>
  );
}

export default StackScreen;
