import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import StackHostNativeComponent from '../../../fabric/stack/StackHostNativeComponent';
import type { StackHostProps } from './StackHost.types';
import SplitColumnMarkerContext from '../../split/SplitColumnMarkerContext';

function StackHost(props: StackHostProps) {
  const { children, ref, direction, ...restProps } = props;

  // RN's `direction` style sets the Android View's layoutDirection on every
  // layout; iOS needs the trait override from `layoutDirection`.
  const directionStyle = Platform.OS === 'android' ? { direction } : undefined;

  const headlessModeEnabled =
    React.useContext(SplitColumnMarkerContext) && Platform.OS === 'ios';

  return (
    <StackHostNativeComponent
      ref={ref}
      style={[
        styles.container,
        directionStyle,
        headlessModeEnabled && styles.headless,
      ]}
      layoutDirection={direction}
      {...restProps}
      headlessModeEnabled={headlessModeEnabled}>
      {children}
    </StackHostNativeComponent>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headless: {
    display: 'contents',
  },
});

export default StackHost;
