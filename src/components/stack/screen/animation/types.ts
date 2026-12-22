import type { ColorValue } from 'react-native';

/**
 * Cubic bezier curve `[x1, y1, x2, y2]`.
 *
 * @remarks
 * `x1` and `x2` must be in `[0, 1]`.
 */
export type StackScreenAnimationBezier = [number, number, number, number];

/**
 * Name of an easing curve.
 *
 * @remarks
 * The following values are supported:
 * - `'linear'` — constant speed.
 * - `'ease'`, `'easeIn'`, `'easeOut'`, `'easeInOut'` — the CSS `ease`,
 *   `ease-in`, `ease-out` and `ease-in-out` curves. `'ease'` is also Core
 *   Animation's default timing function, the curve of the `iosFrom*` presets.
 * - `'standard'`, `'standardAccelerate'`, `'standardDecelerate'`,
 *   `'emphasized'`, `'emphasizedAccelerate'`, `'emphasizedDecelerate'` — the
 *   Material 3 easing tokens of the same names.
 * - `'accelerateDecelerate'`, `'accelerateQuint'`, `'decelerateQuint'` — the
 *   Android platform interpolators of the same names: a cosine curve, and
 *   fifth-power curves that start or end slowly. `'accelerateDecelerate'` is
 *   the curve of the `slideFrom*` presets and `'fade'`, the quint curves are
 *   those of `'fadeFromBottom'` and `'fadeFromTop'`.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function | CSS easing functions}
 * @see {@link https://m3.material.io/styles/motion/easing-and-duration/tokens-specs | Material 3 easing tokens}
 * @see {@link https://developer.android.com/reference/android/R.interpolator | Android platform interpolators}
 */
export type StackScreenAnimationEasingName =
  | 'linear'
  | 'ease'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'standard'
  | 'standardAccelerate'
  | 'standardDecelerate'
  | 'emphasized'
  | 'emphasizedAccelerate'
  | 'emphasizedDecelerate'
  | 'accelerateDecelerate'
  | 'accelerateQuint'
  | 'decelerateQuint';

/**
 * Easing curve: a {@link StackScreenAnimationEasingName} or a
 * {@link StackScreenAnimationBezier}.
 */
export type StackScreenAnimationEasing =
  | StackScreenAnimationEasingName
  | StackScreenAnimationBezier;

/**
 * Distance on the screen: a number is density-independent pixels (dp on
 * Android, points on iOS), `'N%'` is a fraction of the container's width or
 * height.
 */
export type StackScreenAnimationLength = number | `${number}%`;

/**
 * Radius of a screen's corners during a transition.
 *
 * @remarks
 * The following values are supported:
 * - a number — the radius in density-independent pixels (dp on Android,
 *   points on iOS).
 * - `'system'` — the radius of the display's corners. On Android, only the
 *   corners where the screen meets a corner of the app's window are rounded,
 *   and the radius is `0` below Android 12 and in some window modes, such as a
 *   floating window. On iOS, the corners are concentric with the screen's
 *   container (see {@link https://developer.apple.com/documentation/uikit/uicornerradius-swift.struct/containerconcentric(minimum:) | containerConcentric}),
 *   and the radius is `0` below iOS 26.
 */
export type StackScreenAnimationCornerRadius = number | 'system';

/**
 * Timing options every preset except `'default'` and `'none'` accepts.
 *
 * @remarks
 * Options apply to what they are written on: on the whole animation they
 * rescale both transitions, on a transition that transition alone, on a motion
 * that motion alone.
 */
export interface StackScreenAnimationTimingOptions {
  /**
   * Duration in milliseconds.
   *
   * @remarks
   * On a whole animation it replaces the longer of the push and pop transitions
   * and rescales both by the same factor.
   *
   * On Android, a pop by predictive back does not run for this duration. The
   * duration and the delays only set when each part of the pop happens relative
   * to the others: the gesture moves through them, and after the release
   * Android finishes the pop in about half a second. A back key and a tap on
   * the back button of three-button navigation pop the same way. This is a
   * platform limitation.
   *
   * @defaultValue The preset's own duration.
   * @platform android, ios
   */
  duration?: number | undefined;
  /**
   * Curve of every animated property of what the option is written on.
   *
   * @remarks
   * It does not apply to a back gesture (the predictive back gesture on
   * Android, the back swipe on iOS), neither under the finger nor after the
   * release; see
   * {@link StackScreenPropsBase.backGestureEasing | backGestureEasing}.
   *
   * @defaultValue The preset's own curves.
   * @platform android, ios
   */
  easing?: StackScreenAnimationEasing | undefined;
}

/**
 * Presets that slide a screen over the full width or height of the container.
 *
 * @remarks
 * The following values are supported:
 * - `'slideFromRight'`, `'slideFromLeft'` — a horizontal slide from the right
 *   or left edge of the container; both screens move together.
 * - `'slideFromTrailing'`, `'slideFromLeading'` — a horizontal slide from the
 *   trailing or leading edge of the container, the right or left one in a
 *   left-to-right container; both screens move together.
 * - `'slideFromBottom'`, `'slideFromTop'` — a vertical slide from the bottom or
 *   top edge of the container; the other screen stays put.
 *
 * `'slideFromRight'` and `'slideFromLeft'` do not mirror in a right-to-left
 * container; `'slideFromTrailing'` and `'slideFromLeading'` do.
 */
export type StackScreenAnimationSlideFromPresetName =
  | 'slideFromRight'
  | 'slideFromLeft'
  | 'slideFromTrailing'
  | 'slideFromLeading'
  | 'slideFromBottom'
  | 'slideFromTop';

/**
 * Presets that fade a screen while it travels a short distance; the other
 * screen stays put.
 *
 * @remarks
 * The following values are supported:
 * - `'fadeFromBottom'` — the screen rises while fading in.
 * - `'fadeFromTop'` — the screen sinks while fading in.
 */
export type StackScreenAnimationFadeFromPresetName =
  | 'fadeFromBottom'
  | 'fadeFromTop';

/**
 * Presets with the iOS look: the pushed or popped screen travels the full width
 * over a background that moves 30 % with it and is darkened while covered.
 *
 * @remarks
 * The following values are supported:
 * - `'iosFromRight'` — the pushed screen arrives from the right.
 * - `'iosFromLeft'` — the pushed screen arrives from the left.
 * - `'iosFromTrailing'` — the pushed screen arrives from the trailing edge of
 *   the container, the right one in a left-to-right container.
 * - `'iosFromLeading'` — the pushed screen arrives from the leading edge of the
 *   container, the left one in a left-to-right container.
 *
 * `'iosFromRight'` and `'iosFromLeft'` do not mirror in a right-to-left
 * container; `'iosFromTrailing'` and `'iosFromLeading'` do.
 */
export type StackScreenAnimationIosFromPresetName =
  | 'iosFromRight'
  | 'iosFromLeft'
  | 'iosFromTrailing'
  | 'iosFromLeading';

/**
 * Object form of a {@link StackScreenAnimationSlideFromPresetName} preset.
 */
export interface StackScreenAnimationSlideFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: StackScreenAnimationSlideFromPresetName;
}

/**
 * Object form of a {@link StackScreenAnimationSlideFromPresetName} preset
 * written as one screen's motion.
 */
export interface StackScreenAnimationSlideFromMotionPresetConfig
  extends StackScreenAnimationSlideFromPresetConfig {
  /**
   * How far the screen travels.
   *
   * @remarks
   * The background of the `iosFrom*` presets recedes by a `'30%'` slide.
   *
   * @defaultValue `'100%'`
   * @platform android, ios
   */
  distance?: StackScreenAnimationLength | undefined;
}

/**
 * Object form of a {@link StackScreenAnimationFadeFromPresetName} preset.
 */
export interface StackScreenAnimationFadeFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: StackScreenAnimationFadeFromPresetName;
  /**
   * How far the moving screen rises or falls.
   *
   * @defaultValue `'8%'`
   * @platform android, ios
   */
  distance?: StackScreenAnimationLength | undefined;
}

/**
 * Object form of the `'fade'` preset.
 */
export interface StackScreenAnimationFadePresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: 'fade';
}

/**
 * Object form of a {@link StackScreenAnimationIosFromPresetName} preset.
 */
export interface StackScreenAnimationIosFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: StackScreenAnimationIosFromPresetName;
}

/**
 * Object form of the `'none'` preset; it takes no options.
 */
export interface StackScreenAnimationNonePresetConfig {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: 'none';
}

/**
 * Object form of the `'default'` preset; it takes no options.
 */
export interface StackScreenAnimationDefaultPresetConfig {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: 'default';
}

/**
 * Object form of the `'androidActivity'` preset.
 */
export interface StackScreenAnimationAndroidActivityPresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: 'androidActivity';
}

/**
 * Object form of the `'androidFullScreenSurface'` preset.
 */
export interface StackScreenAnimationAndroidFullScreenSurfacePresetConfig
  extends StackScreenAnimationTimingOptions {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'preset';
  /**
   * Name of the preset.
   *
   * @platform android, ios
   */
  name: 'androidFullScreenSurface';
}

/**
 * Preset names allowed as one screen's motion, the
 * {@link StackScreenAnimationCustomTransition.enter | enter} or
 * {@link StackScreenAnimationCustomTransition.exit | exit} value of a
 * {@link StackScreenAnimationCustomTransition}.
 *
 * @remarks
 * A name denotes a motion along its vector: at `enter` the screen arrives along
 * it, at `exit` the screen departs along it.
 *
 * Accepts any {@link StackScreenAnimationSlideFromPresetName} and any
 * {@link StackScreenAnimationFadeFromPresetName} value, plus:
 * - `'none'` — the screen stays put for the whole transition.
 * - `'fade'` — the screen fades in at `enter` and out at `exit`.
 */
export type StackScreenAnimationMotionPresetName =
  | 'none'
  | 'fade'
  | StackScreenAnimationSlideFromPresetName
  | StackScreenAnimationFadeFromPresetName;

/**
 * Object form of a {@link StackScreenAnimationMotionPresetName} preset, with
 * its options.
 */
export type StackScreenAnimationMotionPresetConfig =
  | StackScreenAnimationSlideFromMotionPresetConfig
  | StackScreenAnimationFadeFromPresetConfig
  | StackScreenAnimationFadePresetConfig
  | StackScreenAnimationNonePresetConfig;

/**
 * Timing of one track of a {@link StackScreenAnimationCustomMotion}.
 */
export interface StackScreenAnimationTrackTiming {
  /**
   * Duration in milliseconds.
   *
   * @remarks
   * Whole milliseconds, at least 1. The transition lasts until every track of
   * both screens has ended, and both screens stay in place that long. A list of
   * steps lasts the sum of its delays and durations. On Android, a pop by
   * predictive back does not run for this duration; see
   * {@link StackScreenAnimationTimingOptions.duration}.
   *
   * @platform android, ios
   */
  duration: number;
  /**
   * Milliseconds after the transition starts before the track runs; for a
   * later step of a list, after the previous step ends.
   *
   * @remarks
   * The property sits at `from` until the delay elapses, not at rest: a
   * delayed `opacity: { from: 0 }` keeps the screen invisible that long. A
   * later step holds the value the previous step ended on.
   *
   * @defaultValue `0`
   * @platform android, ios
   */
  delay?: number | undefined;
  /**
   * Curve of the track or step.
   *
   * @remarks
   * It does not apply to a back gesture (the predictive back gesture on
   * Android, the back swipe on iOS), neither under the finger nor after the
   * release; see
   * {@link StackScreenPropsBase.backGestureEasing | backGestureEasing}.
   *
   * @defaultValue `'linear'`
   * @platform android, ios
   */
  easing?: StackScreenAnimationEasing | undefined;
}

/**
 * One animated property of a {@link StackScreenAnimationCustomMotion}, as a
 * `from` / `to` span.
 *
 * @remarks
 * With both endpoints omitted the track holds the rest value for its span,
 * which only lengthens the transition.
 */
export interface StackScreenAnimationTrack
  extends StackScreenAnimationTrackTiming {
  /**
   * Value at the start of the track.
   *
   * @defaultValue The property's rest value: `1` for `opacity` and the scales,
   * `0` for `rotate` and `dim`.
   * @platform android, ios
   */
  from?: number | undefined;
  /**
   * Value at the end of the track.
   *
   * @defaultValue The property's rest value: `1` for `opacity` and the scales,
   * `0` for `rotate` and `dim`.
   * @platform android, ios
   */
  to?: number | undefined;
}

/**
 * A `translateX` or `translateY` track; the endpoints are lengths.
 *
 * @remarks
 * `'N%'` is a fraction of the container's width on `translateX` and of its
 * height on `translateY`. `translateX` is physical: it does not mirror in a
 * right-to-left container.
 */
export interface StackScreenAnimationTranslateTrack
  extends StackScreenAnimationTrackTiming {
  /**
   * Value at the start of the track.
   *
   * @defaultValue `0`
   * @platform android, ios
   */
  from?: StackScreenAnimationLength | undefined;
  /**
   * Value at the end of the track.
   *
   * @defaultValue `0`
   * @platform android, ios
   */
  to?: StackScreenAnimationLength | undefined;
}

/**
 * A scrim over this screen, its opacity animated from `from` to `to` in
 * `[0, 1]`.
 *
 * @remarks
 * The scrim covers this screen only and draws above its content, so either
 * screen of a transition can carry one. An opacity of `0` is no scrim. The
 * scrim's opacity multiplies the color's own alpha.
 */
export interface StackScreenAnimationDimTrack
  extends StackScreenAnimationTrack {
  /**
   * Color of the scrim.
   *
   * @remarks
   * A color that cannot be read is the default one.
   *
   * @defaultValue `'black'`
   * @platform android, ios
   */
  color?: ColorValue | undefined;
}

/**
 * A step after the first of a {@link StackScreenAnimationTrackSequence}.
 */
export interface StackScreenAnimationTrackStep
  extends StackScreenAnimationTrackTiming {
  /**
   * Not taken by a step: it starts at the value the previous step ended on.
   *
   * @platform android
   */
  from?: undefined;
  /**
   * Value at the end of the step.
   *
   * @defaultValue The property's rest value: `1` for `opacity` and the scales,
   * `0` for `rotate` and `dim`.
   * @platform android
   */
  to?: number | undefined;
  /**
   * Not taken by a step: only the first track of a `dim` sequence has a color.
   *
   * @platform android
   */
  color?: undefined;
}

/**
 * A step after the first of a
 * {@link StackScreenAnimationTranslateTrackSequence}.
 */
export interface StackScreenAnimationTranslateTrackStep
  extends StackScreenAnimationTrackTiming {
  /**
   * Not taken by a step: it starts at the value the previous step ended on.
   *
   * @platform android
   */
  from?: undefined;
  /**
   * Value at the end of the step.
   *
   * @defaultValue `0`
   * @platform android
   */
  to?: StackScreenAnimationLength | undefined;
}

/**
 * A track followed by steps, played one after another.
 *
 * @remarks
 * Each step starts at the value the previous step ended on.
 *
 * Supported on Android only.
 *
 * @example
 * The screen shrinks, stays small for 100 ms, then grows back:
 * ```ts
 * scale: [
 *   { to: 0.9, duration: 300 },
 *   { to: 1, delay: 100, duration: 150 },
 * ]
 * ```
 */
export type StackScreenAnimationTrackSequence = readonly [
  StackScreenAnimationTrack,
  ...StackScreenAnimationTrackStep[],
];

/**
 * A `translateX` or `translateY` track followed by steps; see
 * {@link StackScreenAnimationTrackSequence}.
 *
 * @remarks
 * Supported on Android only.
 */
export type StackScreenAnimationTranslateTrackSequence = readonly [
  StackScreenAnimationTranslateTrack,
  ...StackScreenAnimationTranslateTrackStep[],
];

/**
 * A `dim` track followed by steps; see
 * {@link StackScreenAnimationTrackSequence}. Only the first step has a
 * `color`.
 *
 * @remarks
 * Supported on Android only.
 */
export type StackScreenAnimationDimTrackSequence = readonly [
  StackScreenAnimationDimTrack,
  ...StackScreenAnimationTrackStep[],
];

/**
 * One screen's motion written as tracks, one per animated property.
 *
 * @remarks
 * A property without a track stays at rest; a motion without tracks is a
 * screen that stays put, like `'none'`. Scale and rotation apply about the
 * screen's center, then the translation. On iOS the navigation bar is not part
 * of the screen: it does not scale, turn or dim with it, and it is not
 * rounded.
 */
export interface StackScreenAnimationCustomMotion {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'custom';
  /**
   * Horizontal translation.
   *
   * @platform android, ios
   */
  translateX?:
    | StackScreenAnimationTranslateTrack
    | StackScreenAnimationTranslateTrackSequence
    | undefined;
  /**
   * Vertical translation.
   *
   * @platform android, ios
   */
  translateY?:
    | StackScreenAnimationTranslateTrack
    | StackScreenAnimationTranslateTrackSequence
    | undefined;
  /**
   * Opacity of the screen, in `[0, 1]`.
   *
   * @platform android, ios
   */
  opacity?:
    | StackScreenAnimationTrack
    | StackScreenAnimationTrackSequence
    | undefined;
  /**
   * Uniform scale about the center.
   *
   * @remarks
   * {@link StackScreenAnimationCustomMotion.scaleX | scaleX} and
   * {@link StackScreenAnimationCustomMotion.scaleY | scaleY} take their axis
   * over `scale`; an axis they leave out keeps it.
   *
   * @platform android, ios
   */
  scale?:
    | StackScreenAnimationTrack
    | StackScreenAnimationTrackSequence
    | undefined;
  /**
   * Horizontal scale about the center.
   *
   * @platform android, ios
   */
  scaleX?:
    | StackScreenAnimationTrack
    | StackScreenAnimationTrackSequence
    | undefined;
  /**
   * Vertical scale about the center.
   *
   * @platform android, ios
   */
  scaleY?:
    | StackScreenAnimationTrack
    | StackScreenAnimationTrackSequence
    | undefined;
  /**
   * Rotation about the center, clockwise, in degrees.
   *
   * @remarks
   * A number, unlike the `'45deg'` strings of `transform`.
   *
   * @platform android, ios
   */
  rotate?:
    | StackScreenAnimationTrack
    | StackScreenAnimationTrackSequence
    | undefined;
  /**
   * A scrim over this screen.
   *
   * @platform android, ios
   */
  dim?:
    | StackScreenAnimationDimTrack
    | StackScreenAnimationDimTrackSequence
    | undefined;
  /**
   * Rounds the screen's corners for the whole transition.
   *
   * @remarks
   * The `dim` scrim is rounded with the screen.
   *
   * @platform android, ios
   */
  cornerRadius?: StackScreenAnimationCornerRadius | undefined;
}

/**
 * One screen's motion during a transition: the
 * {@link StackScreenAnimationCustomTransition.enter | enter} or
 * {@link StackScreenAnimationCustomTransition.exit | exit} value of a
 * {@link StackScreenAnimationCustomTransition}.
 *
 * @remarks
 * The following values are supported:
 * - a {@link StackScreenAnimationMotionPresetName} — a preset by name.
 * - a {@link StackScreenAnimationMotionPresetConfig} — a preset with options.
 * - a {@link StackScreenAnimationCustomMotion} — a motion written as tracks.
 */
export type StackScreenAnimationMotion =
  | StackScreenAnimationMotionPresetName
  | StackScreenAnimationMotionPresetConfig
  | StackScreenAnimationCustomMotion;

/**
 * Transition built from the two screens' motions.
 *
 * @remarks
 * The draw order is the transition's: on a push
 * the entering screen is drawn over the exiting one, on a pop the exiting
 * screen stays on top. A motion written only on the screen underneath an
 * opaque, still one is not visible.
 */
export interface StackScreenAnimationCustomTransition {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'custom';
  /**
   * Motion of the screen whose view appears.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  enter?: StackScreenAnimationMotion | undefined;
  /**
   * Motion of the screen whose view disappears.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  exit?: StackScreenAnimationMotion | undefined;
}

/**
 * Preset names allowed as a whole transition, the
 * {@link StackScreenAnimationCustom.push | push} or
 * {@link StackScreenAnimationCustom.pop | pop} value of a
 * {@link StackScreenAnimationCustom}.
 *
 * @remarks
 * A name denotes a motion along its vector: the pushed or popped screen moves
 * along it. The position decides the role, so `pop: 'slideFromLeft'` is the
 * pop transition of the `'slideFromRight'` preset, and `pop: 'slideFromRight'`
 * keeps both screens moving left. `'fade'` cross-fades both screens.
 *
 * Accepts any {@link StackScreenAnimationMotionPresetName} and any
 * {@link StackScreenAnimationIosFromPresetName} value.
 */
export type StackScreenAnimationTransitionPresetName =
  | StackScreenAnimationMotionPresetName
  | StackScreenAnimationIosFromPresetName;

/**
 * Object form of a {@link StackScreenAnimationTransitionPresetName} preset,
 * with its options.
 */
export type StackScreenAnimationTransitionPresetConfig =
  | StackScreenAnimationSlideFromPresetConfig
  | StackScreenAnimationFadeFromPresetConfig
  | StackScreenAnimationFadePresetConfig
  | StackScreenAnimationIosFromPresetConfig
  | StackScreenAnimationNonePresetConfig;

/**
 * One transition of a custom animation: the
 * {@link StackScreenAnimationCustom.push | push} or
 * {@link StackScreenAnimationCustom.pop | pop} value of a
 * {@link StackScreenAnimationCustom}.
 *
 * @remarks
 * The following values are supported:
 * - a {@link StackScreenAnimationTransitionPresetName} — a preset by name.
 * - a {@link StackScreenAnimationTransitionPresetConfig} — a preset with
 *   options.
 * - a {@link StackScreenAnimationCustomTransition} — the two screens' motions.
 */
export type StackScreenAnimationTransition =
  | StackScreenAnimationTransitionPresetName
  | StackScreenAnimationTransitionPresetConfig
  | StackScreenAnimationCustomTransition;

/**
 * Animation whose push and pop transitions are named separately.
 *
 * @remarks
 * Every preset but `'default'`, `'androidActivity'` and
 * `'androidFullScreenSurface'` is
 * `{ push: name, pop: <the name whose vector points the other way> }`, so
 * `{ type: 'custom', push: 'slideFromRight', pop: 'slideFromLeft' }` is
 * `'slideFromRight'` spelled out.
 */
export interface StackScreenAnimationCustom {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'custom';
  /**
   * Transition played when the screen is pushed.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  push?: StackScreenAnimationTransition | undefined;
  /**
   * Transition played when the screen is popped.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  pop?: StackScreenAnimationTransition | undefined;
}

/**
 * Preset names allowed as the whole animation, the
 * {@link StackScreenPropsBase.animation | animation} prop itself.
 *
 * @remarks
 * Accepts any {@link StackScreenAnimationTransitionPresetName} value, plus:
 * - `'default'` — the platform's transition. On iOS UIKit's own push and pop
 *   of the navigation controller, which follow the layout direction. On
 *   Android the same as `'androidActivity'`. Takes no options.
 * - `'androidActivity'` — Android's transition between activities. On iOS and
 *   from Android 13 on, both screens slide a short distance, which follows the
 *   layout direction, and the pushed or popped screen fades. Below Android 13,
 *   the zoom of Android 10: both screens zoom, the pushed or popped one fades
 *   and the covered one darkens.
 * - `'androidFullScreenSurface'` — the transition from Android's design guide
 *   for a back gesture between full-screen surfaces. On a pop the screen shrinks
 *   slightly and fades out, then the previous screen fades in, slightly enlarged,
 *   and shrinks to its size. A push, which the guide does not cover, mirrors it.
 *   A back gesture that plays it follows the curve `[0.1, 0.1, 0, 1]` unless
 *   {@link StackScreenPropsBase.backGestureEasing | backGestureEasing} is set, so
 *   the screens change early in the gesture.
 *
 * The pop transition of every preset but `'default'`, `'androidActivity'` and
 * `'androidFullScreenSurface'` is the push transition of the preset whose vector
 * points the other way, so `'slideFromRight'` pops to the right.
 *
 * In a right-to-left container a `'default'` or `'androidActivity'` that slides
 * moves the opposite way to `'iosFromRight'`.
 */
export type StackScreenAnimationPresetName =
  | StackScreenAnimationTransitionPresetName
  | 'default'
  | 'androidActivity'
  | 'androidFullScreenSurface';

/**
 * Object form of a {@link StackScreenAnimationPresetName} preset, with its
 * options.
 */
export type StackScreenAnimationPresetConfig =
  | StackScreenAnimationTransitionPresetConfig
  | StackScreenAnimationDefaultPresetConfig
  | StackScreenAnimationAndroidActivityPresetConfig
  | StackScreenAnimationAndroidFullScreenSurfacePresetConfig;

/**
 * Value of the {@link StackScreenPropsBase.animation | animation} prop of
 * {@link Stack.Screen}.
 *
 * @remarks
 * The following values are supported:
 * - a {@link StackScreenAnimationPresetName} — a preset by name.
 * - a {@link StackScreenAnimationPresetConfig} — a preset with options.
 * - a {@link StackScreenAnimationCustom} — a custom animation.
 */
export type StackScreenAnimation =
  | StackScreenAnimationPresetName
  | StackScreenAnimationPresetConfig
  | StackScreenAnimationCustom;

/**
 * Custom form of the
 * {@link StackScreenPropsBase.backGestureAnimation | backGestureAnimation}
 * prop: only the pop transition, since a back gesture never pushes.
 */
export interface StackScreenBackGestureAnimationCustom {
  /**
   * Discriminator of the object.
   *
   * @platform android, ios
   */
  type: 'custom';
  /**
   * Transition the back gesture plays when it pops the screen.
   *
   * @defaultValue `'none'`
   * @platform android, ios
   */
  pop?: StackScreenAnimationTransition | undefined;
}

/**
 * Value of the
 * {@link StackScreenPropsBase.backGestureAnimation | backGestureAnimation}
 * prop of {@link Stack.Screen}.
 *
 * @remarks
 * The following values are supported:
 * - a {@link StackScreenAnimationPresetName} — a preset by name; the gesture
 *   plays its pop transition.
 * - a {@link StackScreenAnimationPresetConfig} — a preset with options.
 * - a {@link StackScreenBackGestureAnimationCustom} — a custom pop transition.
 *
 * The curves in the value are not applied, see
 * {@link StackScreenPropsBase.backGestureEasing | backGestureEasing}.
 */
export type StackScreenBackGestureAnimation =
  | StackScreenAnimationPresetName
  | StackScreenAnimationPresetConfig
  | StackScreenBackGestureAnimationCustom;
