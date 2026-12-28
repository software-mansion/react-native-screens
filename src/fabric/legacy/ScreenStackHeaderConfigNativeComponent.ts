'use client';

import { codegenNativeComponent } from 'react-native';
import type {
  CodegenTypes as CT,
  HostComponent,
  ViewProps,
  ColorValue,
} from 'react-native';
import type { UnsafeMixed } from '../codegenUtils';

type DirectionType = 'rtl' | 'ltr';

// eslint-disable-next-line @typescript-eslint/ban-types
type OnAttachedEvent = Readonly<{}>;
// eslint-disable-next-line @typescript-eslint/ban-types
type OnDetachedEvent = Readonly<{}>;

type OnPressHeaderBarButtonItemEvent = Readonly<{ buttonId: string }>;
type OnPressHeaderBarButtonMenuItemEvent = Readonly<{ menuId: string }>;

type BackButtonDisplayMode = 'minimal' | 'default' | 'generic';

type BlurEffect =
  | 'none'
  | 'extraLight'
  | 'light'
  | 'dark'
  | 'regular'
  | 'prominent'
  | 'systemUltraThinMaterial'
  | 'systemThinMaterial'
  | 'systemMaterial'
  | 'systemThickMaterial'
  | 'systemChromeMaterial'
  | 'systemUltraThinMaterialLight'
  | 'systemThinMaterialLight'
  | 'systemMaterialLight'
  | 'systemThickMaterialLight'
  | 'systemChromeMaterialLight'
  | 'systemUltraThinMaterialDark'
  | 'systemThinMaterialDark'
  | 'systemMaterialDark'
  | 'systemThickMaterialDark'
  | 'systemChromeMaterialDark';

type UserInterfaceStyle = 'unspecified' | 'light' | 'dark';

type LargeTitleDisplayMode = 'always' | 'inline';

type HeaderLetterSpacing = {
  title?: CT.Float | undefined;
  largeTitle?: CT.Float | undefined;
  backTitle?: CT.Float | undefined;
};

// `undefined` is an internal value used when the prop is not specified on the JS side.
// It is resolved natively: `never` for an opaque header, `automatic` for a translucent one.
type MinimizationBehavior =
  | 'undefined'
  | 'automatic'
  | 'never'
  | 'onScrollDown'
  | 'onScrollUp';

type RestorationBehavior = 'automatic' | 'atScrollEdge';

type SafeAreaAdjustment = 'automatic' | 'enabled' | 'disabled';

export interface NativeProps extends ViewProps {
  onAttached?: CT.DirectEventHandler<OnAttachedEvent> | undefined;
  onDetached?: CT.DirectEventHandler<OnDetachedEvent> | undefined;
  backgroundColor?: ColorValue | undefined;
  backTitle?: string | undefined;
  backTitleFontFamily?: string | undefined;
  backTitleFontSize?: CT.Int32 | undefined;
  backTitleVisible?: CT.WithDefault<boolean, true>;
  color?: ColorValue | undefined;
  direction?: CT.WithDefault<DirectionType, 'ltr'>;
  hidden?: boolean | undefined;
  hideShadow?: boolean | undefined;
  largeTitle?: boolean | undefined;
  largeTitleDisplayMode?: CT.WithDefault<LargeTitleDisplayMode, 'always'>;
  largeTitleFontFamily?: string | undefined;
  largeTitleFontSize?: CT.Int32 | undefined;
  largeTitleFontWeight?: string | undefined;
  largeTitleBackgroundColor?: ColorValue | undefined;
  largeTitleHideShadow?: boolean | undefined;
  largeTitleColor?: ColorValue | undefined;
  translucent?: boolean | undefined;
  title?: string | undefined;
  titleFontFamily?: string | undefined;
  titleFontSize?: CT.Int32 | undefined;
  titleFontWeight?: string | undefined;
  titleColor?: ColorValue | undefined;
  disableBackButtonMenu?: boolean | undefined;
  // An object, so that an omitted spacing stays distinct from an explicit 0.
  letterSpacing?: UnsafeMixed<HeaderLetterSpacing> | undefined;
  backButtonDisplayMode?: CT.WithDefault<BackButtonDisplayMode, 'default'>;
  hideBackButton?: boolean | undefined;
  backButtonInCustomView?: boolean | undefined;
  blurEffect?: CT.WithDefault<BlurEffect, 'none'>;
  minimizationBehavior?: CT.WithDefault<MinimizationBehavior, 'undefined'>;
  restorationBehavior?: CT.WithDefault<RestorationBehavior, 'automatic'>;
  safeAreaAdjustment?: CT.WithDefault<SafeAreaAdjustment, 'automatic'>;
  // TODO: implement this props on iOS
  topInsetEnabled?: boolean | undefined;
  headerLeftBarButtonItems?: CT.UnsafeMixed[] | undefined;
  headerRightBarButtonItems?: CT.UnsafeMixed[] | undefined;
  onPressHeaderBarButtonItem?:
    | CT.DirectEventHandler<OnPressHeaderBarButtonItemEvent>
    | undefined;
  onPressHeaderBarButtonMenuItem?:
    | CT.DirectEventHandler<OnPressHeaderBarButtonMenuItemEvent>
    | undefined;
  synchronousShadowStateUpdatesEnabled?: CT.WithDefault<boolean, true>;

  // Experimental
  userInterfaceStyle?: CT.WithDefault<UserInterfaceStyle, 'unspecified'>;
  consumeTopInset?: CT.WithDefault<boolean, false>;
  consumeLeftInset?: CT.WithDefault<boolean, true>;
  consumeRightInset?: CT.WithDefault<boolean, true>;
  consumeBottomInset?: CT.WithDefault<boolean, true>;
  legacyTopInsetBehavior?: boolean | undefined;
}

export default codegenNativeComponent<NativeProps>(
  'RNSScreenStackHeaderConfig',
  {
    interfaceOnly: true,
  },
) as HostComponent<NativeProps>;
