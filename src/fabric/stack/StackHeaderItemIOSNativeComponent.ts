'use client';

import type {
  CodegenTypes as CT,
  ColorValue,
  HostComponent,
  ImageResolvedAssetSource,
  ViewProps,
} from 'react-native';
import { codegenNativeComponent } from 'react-native';
import { UnsafeMixed } from '../codegenUtils';

export type Placement =
  | 'leading'
  | 'trailing'
  | 'title'
  | 'subtitle'
  | 'largeSubtitle';

export type Variant = 'plain' | 'prominent';

export type StackHeaderMenuItemIOS = {
  id: string;
  type: 'menuItem';
  title?: string | undefined;
  itemType?: 'action' | 'toggle' | 'automatic' | undefined;
  initialToggleState?: boolean | undefined;
  keepsMenuPresented?: boolean | undefined;
  icon?: object | undefined;
};

export type StackHeaderMenuIOS = {
  id: string;
  type: 'menu';
  title?: string | undefined;
  singleSelection?: boolean | undefined;
  icon?: object | undefined;
  displayInline?: boolean | undefined;
  displayAsPalette?: boolean | undefined;
  children: StackHeaderMenuElementIOS[];
};

export type StackHeaderMenuElementIOS =
  | StackHeaderMenuItemIOS
  | StackHeaderMenuIOS;

// eslint-disable-next-line @typescript-eslint/ban-types
export type HeaderItemPressEvent = Readonly<{}>;

export type PlatformIconShared = {
  type: 'imageSource';
  imageSource: ImageResolvedAssetSource;
};

export type PlatformIconIOSTemplate = {
  type: 'templateSource';
  templateSource: ImageResolvedAssetSource;
};

export type PlatformIconIOSSfSymbol = {
  type: 'sfSymbol';
  name: string;
};

export type PlatformIconIOSXcasset = {
  type: 'xcasset';
  name: string;
};

export type PlatformIconIOS =
  | PlatformIconIOSSfSymbol
  | PlatformIconIOSXcasset
  | PlatformIconIOSTemplate
  | PlatformIconShared;

export type StackHeaderItemVisibilityPriorityIOS = 'low' | 'standard' | 'high';

export type StackHeaderItemAxisBehaviorIOS =
  | 'automatic'
  | 'horizontalOnly'
  | 'verticalPreferred';

export interface NativeProps extends ViewProps {
  placement?: CT.WithDefault<Placement, 'trailing'>;
  itemId?: string | undefined;
  identifier?: string | undefined;
  hidesSharedBackground?: CT.WithDefault<boolean, false>;
  visibilityPriority?: CT.WithDefault<
    StackHeaderItemVisibilityPriorityIOS,
    'standard'
  >;
  axisBehavior?: CT.WithDefault<StackHeaderItemAxisBehaviorIOS, 'automatic'>;
  paddingRemoved?: CT.WithDefault<boolean, false>;
  title?: string | undefined;
  icon?: UnsafeMixed<PlatformIconIOS> | undefined;
  menu?: UnsafeMixed<StackHeaderMenuIOS> | undefined;
  menuRepresentation?: UnsafeMixed<StackHeaderMenuIOS> | undefined;
  variant?: CT.WithDefault<Variant, 'plain'>;
  tintColor?: ColorValue | undefined;
  disabled?: CT.WithDefault<boolean, false>;
  respondsToOnPress?: CT.WithDefault<boolean, false>;
  onHeaderItemPress?: CT.DirectEventHandler<HeaderItemPressEvent> | undefined;
}

export default codegenNativeComponent<NativeProps>('RNSStackHeaderItemIOS', {
  interfaceOnly: true,
  excludedPlatforms: ['android'],
}) as HostComponent<NativeProps>;
