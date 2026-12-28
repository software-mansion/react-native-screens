'use client';

import React from 'react';
import {
  ImageResolvedAssetSource,
  StyleSheet,
  processColor,
  type ImageSourcePropType,
} from 'react-native';
import TabsScreenIOSNativeComponent, {
  type IconType,
  type IconImageRenderingMode,
  type IconSymbolRenderingMode,
  type NativeProps as TabsScreenIOSNativeComponentProps,
  type Appearance,
  type ItemAppearance,
  type ItemStateAppearance,
} from '../../../fabric/tabs/TabsScreenIOSNativeComponent';
import type {
  TabsScreenAppearanceIOS,
  TabsScreenItemAppearanceIOS,
  TabsScreenItemStateAppearanceIOS,
  TabsUserInterfaceStyleIOS,
} from './TabsScreen.ios.types';
import type { TabsScreenProps } from './TabsScreen.types';
import type { TabsPlatformIconIOS } from './TabsScreenIcon.types';
import { mapTabsScreenPropsToNative } from './mapTabsScreenProps';
import { useTabsScreen } from './useTabsScreen';

function TabsScreen(props: TabsScreenProps) {
  // android props are safely dropped
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { ios, android, ...baseProps } = props;

  const componentNodeRef =
    React.useRef<React.Component<TabsScreenIOSNativeComponentProps>>(null);

  const {
    onDidAppear,
    onDidDisappear,
    onWillAppear,
    onWillDisappear,
    children,
    style,
    tabBarItemTitle,
    tabBarItemBadgeValue,
    preventsNativeSelection,
    specialEffects,
    ...filteredBaseProps
  } = baseProps;

  const { lifecycleCallbacks } =
    useTabsScreen<TabsScreenIOSNativeComponentProps>({
      componentNodeRef,
      onDidAppear,
      onDidDisappear,
      onWillAppear,
      onWillDisappear,
      screenKey: filteredBaseProps.screenKey,
    });

  const iconProps = parseIconsToNativeProps(
    ios?.tabBarItemIcon,
    ios?.tabBarItemSelectedIcon,
  );

  return (
    <TabsScreenIOSNativeComponent
      collapsable={false}
      style={[style, styles.fillParent]}
      // @ts-ignore - This is debug only anyway
      ref={componentNodeRef}
      {...lifecycleCallbacks}
      {...iconProps}
      {...filteredBaseProps}
      {...mapTabsScreenPropsToNative({
        tabBarItemTitle,
        tabBarItemBadgeValue,
        preventsNativeSelection,
        specialEffects,
      })}
      // iOS-specific
      isTitleUndefined={
        tabBarItemTitle === null || tabBarItemTitle === undefined
      }
      standardAppearance={mapAppearanceToNativeProp(ios?.standardAppearance)}
      scrollEdgeAppearance={mapAppearanceToNativeProp(
        ios?.scrollEdgeAppearance,
      )}
      userInterfaceStyle={mapUserInterfaceStyleToNative(
        ios?.experimental_tabBarUserInterfaceStyle,
      )}
      systemItem={ios?.tabBarItemSystemItem}
      tabRole={ios?.role}
      automaticallyActivatesSearch={ios?.automaticallyActivatesSearch}
      overrideScrollViewContentInsetAdjustmentBehavior={
        ios?.overridesScrollViewContentInsetAdjustmentBehavior
      }>
      {children}
    </TabsScreenIOSNativeComponent>
  );
}

function mapUserInterfaceStyleToNative(
  style: TabsUserInterfaceStyleIOS | undefined,
): TabsScreenIOSNativeComponentProps['userInterfaceStyle'] {
  return style === 'inherit' ? 'unspecified' : style;
}

function mapAppearanceToNativeProp(
  appearance?: TabsScreenAppearanceIOS,
): Appearance | undefined {
  if (!appearance) return undefined;

  const {
    stacked,
    inline,
    compactInline,
    tabBarBackgroundColor,
    tabBarBlurEffect,
    tabBarShadowColor,
  } = appearance;

  return {
    ...appearance,
    stacked: mapItemAppearanceToNativeProp(stacked),
    inline: mapItemAppearanceToNativeProp(inline),
    compactInline: mapItemAppearanceToNativeProp(compactInline),
    tabBarBackgroundColor: processColor(tabBarBackgroundColor),
    tabBarBlurEffect:
      tabBarBlurEffect === 'default' ? 'systemDefault' : tabBarBlurEffect,
    tabBarShadowColor: processColor(tabBarShadowColor),
  };
}

function mapItemAppearanceToNativeProp(
  itemAppearance?: TabsScreenItemAppearanceIOS,
): ItemAppearance | undefined {
  if (!itemAppearance) return undefined;

  const { normal, selected, focused } = itemAppearance;

  return {
    ...itemAppearance,
    normal: mapItemStateAppearanceToNativeProp(normal),
    selected: mapItemStateAppearanceToNativeProp(selected),
    focused: mapItemStateAppearanceToNativeProp(focused),
  };
}

function mapItemStateAppearanceToNativeProp(
  itemStateAppearance?: TabsScreenItemStateAppearanceIOS,
): ItemStateAppearance | undefined {
  if (!itemStateAppearance) return undefined;

  const {
    tabBarItemTitleFontColor,
    tabBarItemIconColor,
    tabBarItemBadgeBackgroundColor,
    tabBarItemTitleFontWeight,
  } = itemStateAppearance;

  return {
    ...itemStateAppearance,
    tabBarItemTitleFontColor: processColor(tabBarItemTitleFontColor),
    tabBarItemIconColor: processColor(tabBarItemIconColor),
    tabBarItemBadgeBackgroundColor: processColor(
      tabBarItemBadgeBackgroundColor,
    ),
    tabBarItemTitleFontWeight:
      tabBarItemTitleFontWeight !== undefined
        ? String(tabBarItemTitleFontWeight)
        : undefined,
  };
}

function parseIconsToNativeProps(
  icon: TabsPlatformIconIOS | undefined,
  selectedIcon: TabsPlatformIconIOS | undefined,
): {
  imageIconResource?: ImageResolvedAssetSource | undefined;
  drawableIconResourceName?: string | undefined;
  iconType?: IconType | undefined;
  iconImageRenderingMode?: IconImageRenderingMode | undefined;
  iconSymbolRenderingMode?: IconSymbolRenderingMode | undefined;
  iconImageSource?: ImageSourcePropType | undefined;
  iconResourceName?: string | undefined;
  selectedIconImageRenderingMode?: IconImageRenderingMode | undefined;
  selectedIconSymbolRenderingMode?: IconSymbolRenderingMode | undefined;
  selectedIconImageSource?: ImageSourcePropType | undefined;
  selectedIconResourceName?: string | undefined;
} {
  const parsedIcon = parseIconToNativeProps(icon);
  const parsedSelectedIcon = parseIconToNativeProps(selectedIcon);

  if (
    parsedIcon.iconType !== undefined &&
    parsedSelectedIcon.iconType !== undefined &&
    parsedIcon.iconType !== parsedSelectedIcon.iconType
  ) {
    throw new Error(
      '[RNScreens] tabBarItemIcon and tabBarItemSelectedIcon must be same type.',
    );
  } else if (
    parsedIcon.iconType === undefined &&
    parsedSelectedIcon.iconType !== undefined
  ) {
    throw new Error(
      '[RNScreens] To use tabBarItemSelectedIcon prop, the tabBarItemIcon prop must also be provided.',
    );
  }

  return {
    iconType: parsedIcon.iconType,
    iconImageRenderingMode: parsedIcon.iconImageRenderingMode,
    iconSymbolRenderingMode: parsedIcon.iconSymbolRenderingMode,
    iconImageSource: parsedIcon.iconImageSource,
    iconResourceName: parsedIcon.iconResourceName,
    selectedIconImageRenderingMode: parsedSelectedIcon.iconImageRenderingMode,
    selectedIconSymbolRenderingMode: parsedSelectedIcon.iconSymbolRenderingMode,
    selectedIconImageSource: parsedSelectedIcon.iconImageSource,
    selectedIconResourceName: parsedSelectedIcon.iconResourceName,
  };
}

function mapRenderingModeToNative<T extends string>(
  renderingMode: T | undefined,
): Exclude<T, 'automatic'> | 'default' | undefined {
  return renderingMode === 'automatic'
    ? 'default'
    : (renderingMode as Exclude<T, 'automatic'> | undefined);
}

function parseIconToNativeProps(icon: TabsPlatformIconIOS | undefined): {
  iconType?: IconType | undefined;
  iconImageRenderingMode?: IconImageRenderingMode | undefined;
  iconSymbolRenderingMode?: IconSymbolRenderingMode | undefined;
  iconImageSource?: ImageSourcePropType | undefined;
  iconResourceName?: string | undefined;
} {
  if (!icon) {
    return {};
  }

  if (icon.type === 'sfSymbol') {
    return {
      iconType: 'sfSymbol',
      iconSymbolRenderingMode: mapRenderingModeToNative(icon.renderingMode),
      iconResourceName: icon.name,
    };
  } else if (icon.type === 'imageSource') {
    return {
      iconType: 'image',
      iconImageRenderingMode: mapRenderingModeToNative(icon.renderingMode),
      iconImageSource: icon.imageSource,
    };
  } else {
    throw new Error(
      '[RNScreens] Incorrect icon format for iOS. You must provide `sfSymbol` or `imageSource`.',
    );
  }
}

export default TabsScreen;

const styles = StyleSheet.create({
  fillParent: {
    position: 'absolute',
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
