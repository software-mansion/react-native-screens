import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import type { HostInstance } from 'react-native';
import StackHostNativeComponent from '../../../fabric/stack/StackHostNativeComponent';
import type { StackHostProps } from './StackHost.types';
import SplitColumnMarkerContext from '../../split/SplitColumnMarkerContext';
import isDirectAndOnlyChildOfSplitColumn from '../../split/isDirectAndOnlyChildOfSplitColumn';

function StackHost(props: StackHostProps) {
  const { children, ref, direction, ...restProps } = props;

  // Android lays the native subtree out by the View's layoutDirection, which RN
  // sets from the `direction` style on every layout. iOS lays system views out by
  // the layoutDirection trait, which the native side overrides from
  // `layoutDirection`.
  const directionStyle = Platform.OS === 'android' ? { direction } : undefined;

  const nativeRef = React.useRef<HostInstance>(null);
  React.useImperativeHandle(ref, () => nativeRef.current!, []);

  const isRenderedInSplitColumn =
    React.useContext(SplitColumnMarkerContext) && Platform.OS === 'ios';
  const [isMisplacedInSplitColumn, setIsMisplacedInSplitColumn] =
    React.useState(false);

  // A layout effect, because native reads `headlessModeEnabled` only once.
  React.useLayoutEffect(() => {
    if (
      isRenderedInSplitColumn &&
      !isDirectAndOnlyChildOfSplitColumn(nativeRef.current)
    ) {
      console.error(
        '[RNScreens] Stack.Host is rendered in a Split.Column, but it is not the direct and only child of the column, so it is not integrated with the column. Set disableStackIntegration on the Split.Column to nest the stack as plain content.',
      );
      setIsMisplacedInSplitColumn(true);
    }
  }, [isRenderedInSplitColumn]);

  const headlessModeEnabled =
    isRenderedInSplitColumn && !isMisplacedInSplitColumn;

  return (
    <StackHostNativeComponent
      ref={nativeRef}
      style={[
        styles.container,
        directionStyle,
        headlessModeEnabled && styles.headless,
      ]}
      layoutDirection={direction}
      {...restProps}
      headlessModeEnabled={headlessModeEnabled}>
      <SplitColumnMarkerContext.Provider value={headlessModeEnabled}>
        {children}
      </SplitColumnMarkerContext.Provider>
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
