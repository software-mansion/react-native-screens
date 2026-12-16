import type { ViewProps } from 'react-native';
import type { EmptyEventPayload, NativeEventHandler } from '../../shared/types';
import type {
  StackScreenAnimation,
  StackScreenBackGestureAnimation,
} from './animation';
import type { StackScreenPropsIOS } from './StackScreen.ios.types';

/**
 * Payload of the native dismiss event.
 *
 * @note
 * This is an implementation detail and may change. {@link Stack.Screen} turns
 * this event into a call of
 * {@link StackScreenPropsBase.onDismiss | onDismiss} or
 * {@link StackScreenPropsBase.onNativeDismiss | onNativeDismiss}.
 */
export type OnDismissEventPayload = {
  /**
   * Whether the user dismissed the screen natively (`true`) or the screen was
   * popped because its
   * {@link StackScreenPropsBase.activityMode | activityMode} became
   * `'detached'` (`false`).
   *
   * @platform android, ios
   */
  isNativeDismiss: boolean;
};

/**
 * Whether a screen is on the native stack.
 *
 * @remarks
 * The following values are supported:
 * - `'attached'` — the screen is on the native stack.
 * - `'detached'` — the screen stays mounted, but it is not on the native
 *   stack.
 */
export type StackScreenActivityMode = 'detached' | 'attached';

/**
 * Transition a replace plays, see
 * {@link StackScreenPropsBase.replaceAnimation | replaceAnimation}.
 *
 * @remarks
 * The following values are supported:
 * - `'pop'` — plays the outgoing screen's pop transition: the outgoing screen
 *   leaves on top, as if it had been popped and the incoming screen had been
 *   underneath.
 * - `'push'` — plays the incoming screen's push transition: the incoming
 *   screen covers the outgoing one, as if it had been pushed.
 */
export type StackScreenReplaceAnimation = 'push' | 'pop';

/**
 * Function called when a {@link Stack.Screen} is dismissed.
 *
 * @param screenKey - The {@link StackScreenPropsBase.screenKey | screenKey} of
 *   the dismissed screen.
 */
export type StackScreenDismissHandler = (screenKey: string) => void;

/**
 * Cross-platform props for {@link Stack.Screen}.
 */
export interface StackScreenPropsBase {
  /**
   * Content of the screen.
   *
   * @platform android, ios
   */
  children?: ViewProps['children'] | undefined;

  // Control
  /**
   * Whether the screen is on the native stack.
   *
   * @remarks
   * Changing it to `'attached'` pushes the screen and changing it to
   * `'detached'` pops it. Only the topmost attached screen can be popped,
   * and at least one screen must stay attached.
   *
   * @platform android, ios
   */
  activityMode: StackScreenActivityMode;
  /**
   * Key that identifies the screen.
   *
   * @remarks
   * It must be unique within the stack and must not change.
   *
   * @platform android, ios
   */
  screenKey: string;

  // Events
  /**
   * Called when the screen is about to appear.
   *
   * @platform android, ios
   */
  onWillAppear?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * Called when the screen has appeared.
   *
   * @platform android, ios
   */
  onDidAppear?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * Called when the screen is about to disappear.
   *
   * @platform android, ios
   */
  onWillDisappear?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * Called when the screen has disappeared.
   *
   * @platform android, ios
   */
  onDidDisappear?: NativeEventHandler<EmptyEventPayload> | undefined;
  /**
   * Called when the screen was popped because its
   * {@link StackScreenPropsBase.activityMode | activityMode} became
   * `'detached'`.
   *
   * @platform android, ios
   */
  onDismiss?: StackScreenDismissHandler | undefined;
  /**
   * Called when the user dismissed the screen natively, such as with the back
   * button or the back gesture, while it was still `'attached'`.
   *
   * @remarks
   * The screen is no longer on the native stack: remove it from your state
   * instead of changing its
   * {@link StackScreenPropsBase.activityMode | activityMode} to `'detached'`.
   *
   * @platform android, ios
   */
  onNativeDismiss?: StackScreenDismissHandler | undefined;
  /**
   * Called when the user tries to dismiss the screen natively, but
   * {@link StackScreenPropsBase.preventNativeDismiss | preventNativeDismiss}
   * stops it.
   *
   * @platform android
   */
  onNativeDismissPrevented?: NativeEventHandler<EmptyEventPayload> | undefined;

  // Configuration
  /**
   * Prevents the user from dismissing the screen natively with the header
   * back button or the system back.
   *
   * @defaultValue `false`
   * @platform android
   */
  preventNativeDismiss?: boolean | undefined;
  /**
   * Animation of this screen: the transition played when it is pushed onto the
   * stack and the one played when it is popped.
   *
   * @remarks
   * The value on the incoming screen drives a push; the value on the outgoing
   * screen drives a pop. A replace plays the pop transition of the outgoing
   * screen or the push transition of the incoming one, see
   * {@link StackScreenPropsBase.replaceAnimation | replaceAnimation}. Changing
   * the value on the top screen takes effect for the next pop.
   *
   * On Android, the back gesture plays this pop unless
   * {@link StackScreenPropsBase.backGestureAnimation | backGestureAnimation}
   * is set.
   *
   * On iOS, a pop by the back swipe plays UIKit's transition when the pop is
   * `'default'`, and the screen's own pop otherwise.
   *
   * @note
   * A value the native side cannot use logs a warning and falls back to
   * `'default'` for the whole prop. This fallback may change.
   *
   * @defaultValue `'default'`
   * @platform android, ios
   */
  animation?: StackScreenAnimation | undefined;
  /**
   * Animation the back gesture plays when it pops this screen.
   *
   * @remarks
   * The gesture plays the pop transition of the value, and the screens follow
   * the finger linearly: `easing` options and a preset's own curves inside the
   * value have no effect. Every other pop plays
   * {@link StackScreenPropsBase.animation | animation}: the header back
   * button, a pop from JS, a back key, and a tap on the back button of
   * three-button navigation. Holding that button plays this prop where the
   * system previews the back while the button is held. It plays the whole
   * transition, so the previous screen can be fully shown before the button is
   * released.
   *
   * The prop needs the predictive back gesture: Android 14 or later, with
   * predictive back enabled for the app. Without it the system back plays
   * `animation`.
   *
   * The value is read when the gesture starts.
   *
   * @note
   * Android reports a very short gesture like a back key, so it can play
   * `animation`.
   *
   * An invalid value logs a warning and is treated as not set.
   *
   * @defaultValue The pop transition of `animation`.
   * @platform android
   */
  backGestureAnimation?: StackScreenBackGestureAnimation | undefined;
  /**
   * Which transition a replace plays when this screen is the one replacing the
   * top of the stack.
   *
   * @defaultValue `'pop'`
   * @platform android, ios
   */
  replaceAnimation?: StackScreenReplaceAnimation | undefined;
}

/**
 * Props for {@link Stack.Screen}.
 */
export interface StackScreenProps extends StackScreenPropsBase {
  /**
   * iOS-specific props.
   *
   * @platform ios
   */
  ios?: StackScreenPropsIOS | undefined;
}
