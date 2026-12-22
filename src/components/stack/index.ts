import { StackHost } from './host';
import { StackScreen } from './screen';
import { StackHeaderConfig } from './header';

export type {
  StackHostProps,
  StackColorSchemeAndroid,
  StackDirectionAndroid,
} from './host';

export type {
  StackScreenActivityMode,
  StackScreenReplaceAnimation,
  StackScreenDismissHandler,
  StackScreenProps,
  StackScreenAnimation,
  StackScreenAnimationPresetName,
  StackScreenAnimationFadeFromEdgePresetName,
  StackScreenAnimationTimedPresetName,
  StackScreenAnimationUntimedPresetName,
  StackScreenAnimationPresetRef,
  StackScreenAnimationFadeFromEdgePresetRef,
  StackScreenAnimationTimedPresetRef,
  StackScreenAnimationUntimedPresetRef,
  StackScreenAnimationTimingOptions,
  StackScreenAnimationEasing,
  StackScreenAnimationEasingName,
  StackScreenAnimationBezier,
  StackScreenAnimationLength,
} from './screen';

export type {
  StackHeaderConfigPropsBase,
  StackHeaderConfigProps,
  StackHeaderConfigCommands,
  StackHeaderConfigElementFactory,
  StackHeaderConfigPressHandler,
  StackHeaderConfigMenuSelectionHandler,
  // Android
  StackPlatformIconAndroid,
  StackHeaderConfigTypeAndroid,
  StackHeaderConfigLayoutModeAndroid,
  StackHeaderConfigTitleHorizontalGravityAndroid,
  StackHeaderConfigTitleVerticalGravityAndroid,
  StackHeaderConfigCollapsedTitleGravityModeAndroid,
  StackHeaderConfigBackgroundSubviewCollapseModeAndroid,
  StackHeaderConfigToolbarSubviewAndroid,
  StackHeaderConfigBackgroundSubviewAndroid,
  StackHeaderConfigPropsAndroid,
  StackHeaderConfigCommandsAndroid,
  StackHeaderConfigToolbarMenuAndroid,
  StackHeaderConfigToolbarMenuBaseAndroid,
  StackHeaderConfigToolbarMenuElementAndroid,
  StackHeaderConfigToolbarMenuGroupAndroid,
  StackHeaderConfigToolbarMenuItemAndroid,
  StackHeaderConfigToolbarMenuElementBaseAndroid,
  StackHeaderConfigToolbarMenuElementOptionsAndroid,
  StackHeaderConfigToolbarMenuElementUpdateAndroid,
  StackHeaderConfigToolbarMenuItemShowAsActionAndroid,
  StackHeaderConfigToolbarMenuItemTypeAndroid,
  // iOS
  StackPlatformIconIOS,
  StackHeaderConfigBackButtonDisplayModeIOS,
  StackHeaderConfigMinimizationBehaviorIOS,
  StackHeaderConfigRestorationBehaviorIOS,
  StackHeaderConfigSafeAreaAdjustmentIOS,
  StackHeaderConfigItemVisibilityPriorityIOS,
  StackHeaderConfigItemAxisBehaviorIOS,
  StackHeaderConfigPropsIOS,
  StackHeaderConfigAppearanceIOS,
  StackHeaderConfigButtonAppearanceIOS,
  StackHeaderConfigButtonStateAppearanceIOS,
  StackHeaderConfigItemVariantIOS,
  StackHeaderConfigItemBaseIOS,
  StackHeaderConfigItemIOS,
  StackHeaderConfigButtonItemIOS,
  StackHeaderConfigCustomItemIOS,
  StackHeaderConfigTitleCustomItemIOS,
  StackHeaderConfigSpacerItemIOS,
  StackHeaderConfigFixedSpacerItemIOS,
  StackHeaderConfigFlexibleSpacerItemIOS,
  StackHeaderConfigSupportsMenuIOS,
  StackHeaderConfigSupportsInlineVisualModificationsIOS,
  StackHeaderConfigSupportsVisibilityPriorityIOS,
  StackHeaderConfigSupportsAxisBehaviorIOS,
  StackHeaderConfigSupportsIdentifierIOS,
  StackHeaderConfigCommandsIOS,
  StackHeaderConfigMenuIOS,
  StackHeaderConfigMenuItemIOS,
  StackHeaderConfigMenuItemTypeIOS,
  StackHeaderConfigMenuElementIOS,
  StackHeaderConfigMenuItemOptionsIOS,
  StackHeaderConfigMenuOptionsIOS,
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
