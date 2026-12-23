'use client';

import { codegenNativeComponent } from 'react-native';
import type {
  CodegenTypes as CT,
  ColorValue,
  HostComponent,
  ViewProps,
} from 'react-native';

// #region General helpers

type TabSelectedEvent = {
  selectedScreenKey: string;
  provenance: CT.Int32;
  isRepeated: boolean;
  hasTriggeredSpecialEffect: boolean;
  actionOrigin: 'user' | 'programmaticJs' | 'programmaticNative' | 'implicit';
};

type NavigationStateRequest = {
  selectedScreenKey: string;
  baseProvenance: CT.Int32;
};

type TabSelectionRejectedEvent = Readonly<{
  selectedScreenKey: string;
  provenance: CT.Int32;
  rejectedScreenKey: string;
  rejectedBaseProvenance: CT.Int32;
  rejectionReason: 'stale' | 'repeated';
}>;

type TabSelectionPreventedEvent = Readonly<{
  selectedScreenKey: string;
  provenance: CT.Int32;
  preventedScreenKey: string;
}>;

type TabsHostColorScheme = 'inherit' | 'light' | 'dark';

// #endregion General helpers

// #region Android-specific helpers

type TabsHostTabBarItemIconGravityAndroid = 'auto' | 'top' | 'start';

type TabsHostTabBarItemGravityAndroid =
  | 'auto'
  | 'topCenter'
  | 'center'
  | 'startCenter';

// #endregion Android-specific helpers

export interface NativeProps extends ViewProps {
  // Control
  navStateRequest: NavigationStateRequest;
  rejectStaleNavStateUpdates?: CT.WithDefault<boolean, false>;

  // Events
  onTabSelected?: CT.DirectEventHandler<TabSelectedEvent> | undefined;
  onTabSelectionRejected?:
    | CT.DirectEventHandler<TabSelectionRejectedEvent>
    | undefined;
  onTabSelectionPrevented?:
    | CT.DirectEventHandler<TabSelectionPreventedEvent>
    | undefined;

  // General
  tabBarHidden?: CT.WithDefault<boolean, false>;
  nativeContainerBackgroundColor?: ColorValue | undefined;
  colorScheme?: CT.WithDefault<TabsHostColorScheme, 'inherit'>;

  // Android-specific props
  tabBarRespectsIMEInsets?: CT.WithDefault<boolean, false>;
  tabBarItemIconGravity?: CT.WithDefault<
    TabsHostTabBarItemIconGravityAndroid,
    'auto'
  >;
  tabBarItemGravity?: CT.WithDefault<TabsHostTabBarItemGravityAndroid, 'auto'>;
  tabBarItemPaddingTop?: CT.WithDefault<CT.Float, -1.0>;
  tabBarItemPaddingBottom?: CT.WithDefault<CT.Float, -1.0>;
  tabBarItemActiveIndicatorLabelPadding?: CT.WithDefault<CT.Float, -1.0>;
  tabBarItemIconLabelHorizontalSpacing?: CT.WithDefault<CT.Float, -1.0>;
  tabBarItemLabelMaxLines?: CT.WithDefault<CT.Int32, 0>;
}

export default codegenNativeComponent<NativeProps>('RNSTabsHostAndroid', {
  interfaceOnly: true,
  excludedPlatforms: ['iOS'],
}) as HostComponent<NativeProps>;
