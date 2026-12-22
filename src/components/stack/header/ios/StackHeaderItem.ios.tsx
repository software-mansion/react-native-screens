import React, { useCallback, useMemo } from 'react';
import StackHeaderItemIOSNativeComponent from '../../../../fabric/stack/StackHeaderItemIOSNativeComponent';
import type { HeaderItemPressEvent } from '../../../../fabric/stack/StackHeaderItemIOSNativeComponent';
import type { StackHeaderItemProps } from './StackHeaderItem.ios.types';
import { NativeSyntheticEvent, StyleSheet } from 'react-native';
import { resolveIconAssetSources } from './iconUtils.ios';
import { mapMenuToNative } from './menuUtils.ios';
import { negate } from '../../../helpers/negate';

export default function StackHeaderItem(props: StackHeaderItemProps) {
  const {
    render,
    onPress,
    icon,
    menu,
    menuRepresentation,
    isEnabled,
    sharedBackgroundVisible,
    removesPadding,
    ...rest
  } = props;

  const handlePress = useCallback(
    (_event: NativeSyntheticEvent<HeaderItemPressEvent>) => {
      onPress?.();
    },
    [onPress],
  );

  const resolvedIcon = useMemo(() => resolveIconAssetSources(icon), [icon]);
  const resolvedMenu = useMemo(
    () => (menu != null ? mapMenuToNative(menu) : undefined),
    [menu],
  );
  const resolvedMenuRepresentation = useMemo(
    () =>
      menuRepresentation != null
        ? mapMenuToNative(menuRepresentation)
        : undefined,
    [menuRepresentation],
  );

  return (
    <StackHeaderItemIOSNativeComponent
      {...rest}
      disabled={negate(isEnabled)}
      hidesSharedBackground={negate(sharedBackgroundVisible)}
      paddingRemoved={removesPadding}
      icon={resolvedIcon}
      menu={resolvedMenu}
      menuRepresentation={resolvedMenuRepresentation}
      // We need to tell iOS that we want the handler to be attached only when we actually require it
      // because doing so makes the menu appear on long press instead of tap
      respondsToOnPress={!!onPress}
      onHeaderItemPress={handlePress}
      style={styles.config}>
      {render?.()}
    </StackHeaderItemIOSNativeComponent>
  );
}

const styles = StyleSheet.create({
  config: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
