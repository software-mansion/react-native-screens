import React from 'react';
import { StackHeaderSubviewProps } from './StackHeaderSubview.android.types';
import { StyleSheet } from 'react-native';
import StackHeaderSubviewAndroidNativeComponent from '../../../../fabric/stack/StackHeaderSubviewAndroidNativeComponent';

function StackHeaderSubview(props: StackHeaderSubviewProps) {
  const { children, collapseMode, ...filteredProps } = props;
  return (
    <StackHeaderSubviewAndroidNativeComponent
      collapsable={false}
      style={
        filteredProps.type === 'background'
          ? StyleSheet.absoluteFill
          : styles.absoluteStartTop
      }
      {...filteredProps}
      collapseMode={collapseMode === 'none' ? 'off' : collapseMode}>
      {children}
    </StackHeaderSubviewAndroidNativeComponent>
  );
}

export default StackHeaderSubview;

const styles = StyleSheet.create({
  absoluteStartTop: {
    position: 'absolute',
    start: 0,
    top: 0,
  },
});
