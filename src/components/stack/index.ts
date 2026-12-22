import { StackHost } from './host';
import { StackScreen } from './screen';
import { StackHeaderConfig } from './header';

export type { StackHostProps, StackColorScheme, StackDirection } from './host';

export type {
  StackScreenActivityMode,
  StackScreenReplaceAnimation,
  StackScreenDismissHandler,
  StackScreenPropsBase,
  StackScreenProps,
  StackScreenPropsIOS,
  StackScreenAnimation,
  StackScreenAnimationPresetName,
  StackScreenAnimationPresetConfig,
  StackScreenAnimationCustom,
  StackScreenAnimationTransition,
  StackScreenAnimationTransitionPresetName,
  StackScreenAnimationTransitionPresetConfig,
  StackScreenAnimationCustomTransition,
  StackScreenAnimationMotion,
  StackScreenAnimationMotionPresetName,
  StackScreenAnimationMotionPresetConfig,
  StackScreenAnimationCustomMotion,
  StackScreenAnimationTrackTiming,
  StackScreenAnimationTrack,
  StackScreenAnimationTranslateTrack,
  StackScreenAnimationDimTrack,
  StackScreenAnimationTrackStep,
  StackScreenAnimationTranslateTrackStep,
  StackScreenAnimationTrackSequence,
  StackScreenAnimationTranslateTrackSequence,
  StackScreenAnimationDimTrackSequence,
  StackScreenAnimationSlideFromPresetName,
  StackScreenAnimationSlideFromPresetConfig,
  StackScreenAnimationSlideFromMotionPresetConfig,
  StackScreenAnimationFadeFromPresetName,
  StackScreenAnimationFadeFromPresetConfig,
  StackScreenAnimationFadePresetConfig,
  StackScreenAnimationIosFromPresetName,
  StackScreenAnimationIosFromPresetConfig,
  StackScreenAnimationNonePresetConfig,
  StackScreenAnimationDefaultPresetConfig,
  StackScreenAnimationAndroidActivityPresetConfig,
  StackScreenAnimationAndroidFullScreenSurfacePresetConfig,
  StackScreenAnimationTimingOptions,
  StackScreenAnimationEasing,
  StackScreenAnimationEasingName,
  StackScreenAnimationBezier,
  StackScreenAnimationLength,
  StackScreenAnimationCornerRadius,
  StackScreenBackGestureAnimation,
  StackScreenBackGestureAnimationCustom,
} from './screen';

export type {
  StackHeaderConfigPropsBase,
  StackHeaderConfigProps,
  StackHeaderConfigRef,
  StackHeaderElementFactory,
  StackHeaderPressHandler,
  StackHeaderMenuSelectionHandler,
  // Android
  StackPlatformIconAndroid,
  StackHeaderTypeAndroid,
  StackHeaderLayoutModeAndroid,
  StackHeaderTitleHorizontalGravityAndroid,
  StackHeaderTitleVerticalGravityAndroid,
  StackHeaderCollapsedTitleGravityModeAndroid,
  StackHeaderBackgroundSubviewCollapseModeAndroid,
  StackHeaderToolbarSubviewAndroid,
  StackHeaderBackgroundSubviewAndroid,
  StackHeaderConfigPropsAndroid,
  StackHeaderConfigCommandsAndroid,
  StackHeaderToolbarMenuAndroid,
  StackHeaderToolbarMenuBaseAndroid,
  StackHeaderToolbarMenuElementAndroid,
  StackHeaderToolbarMenuGroupAndroid,
  StackHeaderToolbarMenuItemAndroid,
  StackHeaderToolbarMenuItemBaseAndroid,
  StackHeaderToolbarMenuElementOptionsAndroid,
  StackHeaderToolbarMenuElementUpdateAndroid,
  StackHeaderToolbarMenuItemShowAsActionAndroid,
  StackHeaderToolbarMenuItemTypeAndroid,
  // iOS
  StackPlatformIconIOS,
  StackHeaderBackButtonDisplayModeIOS,
  StackHeaderMinimizationBehaviorIOS,
  StackHeaderRestorationBehaviorIOS,
  StackHeaderSafeAreaAdjustmentIOS,
  StackHeaderItemVisibilityPriorityIOS,
  StackHeaderItemAxisBehaviorIOS,
  StackHeaderConfigPropsIOS,
  StackHeaderAppearanceIOS,
  StackHeaderButtonAppearanceIOS,
  StackHeaderButtonStateAppearanceIOS,
  StackHeaderItemVariantIOS,
  StackHeaderItemBaseIOS,
  StackHeaderItemIOS,
  StackHeaderButtonItemIOS,
  StackHeaderCustomItemIOS,
  StackHeaderTitleCustomItemIOS,
  StackHeaderSpacerItemIOS,
  StackHeaderFixedSpacerItemIOS,
  StackHeaderFlexibleSpacerItemIOS,
  StackHeaderSupportsMenuIOS,
  StackHeaderSupportsInlineVisualModificationsIOS,
  StackHeaderSupportsVisibilityPriorityIOS,
  StackHeaderSupportsAxisBehaviorIOS,
  StackHeaderSupportsIdentifierIOS,
  StackHeaderConfigCommandsIOS,
  StackHeaderMenuIOS,
  StackHeaderMenuItemIOS,
  StackHeaderMenuItemTypeIOS,
  StackHeaderMenuElementIOS,
  StackHeaderMenuItemOptionsIOS,
  StackHeaderMenuOptionsIOS,
} from './header';

/**
 * Native stack of screens, pushed and popped with platform transitions.
 *
 * @remarks
 * {@link Stack.Host} presents the screens declared with {@link Stack.Screen},
 * and each screen configures its header with {@link Stack.HeaderConfig}.
 *
 * @namespace
 */
export const Stack = {
  /**
   * Container that presents its {@link Stack.Screen} children as a native
   * stack.
   *
   * @platform android, ios
   */
  Host: StackHost,
  /**
   * A screen of {@link Stack.Host}.
   *
   * @platform android, ios
   */
  Screen: StackScreen,
  /**
   * Configures the native header of the {@link Stack.Screen} it is rendered
   * in.
   *
   * @remarks
   * On Android, it must be the last child of the screen.
   *
   * @platform android, ios
   */
  HeaderConfig: StackHeaderConfig,
};
