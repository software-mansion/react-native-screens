import type { ProcessedColorValue } from 'react-native';

// Types of the animation props of both stack screen specs. Codegen reads the
// props as `UnsafeMixed`, so the types can live outside the spec files.

type StackScreenAnimationBezier = [number, number, number, number];

type StackScreenAnimationEasingName =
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

export type StackScreenAnimationEasing =
  | StackScreenAnimationEasingName
  | StackScreenAnimationBezier;

type StackScreenAnimationLength = number | `${number}%`;

type StackScreenAnimationCornerRadius = number | 'system';

interface StackScreenAnimationTimingOptions {
  duration?: number | undefined;
  easing?: StackScreenAnimationEasing | undefined;
}

type StackScreenAnimationSlideFromPresetName =
  | 'slideFromRight'
  | 'slideFromLeft'
  | 'slideFromTrailing'
  | 'slideFromLeading'
  | 'slideFromBottom'
  | 'slideFromTop';

type StackScreenAnimationFadeFromPresetName = 'fadeFromBottom' | 'fadeFromTop';

type StackScreenAnimationIosFromPresetName =
  | 'iosFromRight'
  | 'iosFromLeft'
  | 'iosFromTrailing'
  | 'iosFromLeading';

interface StackScreenAnimationSlideFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: StackScreenAnimationSlideFromPresetName;
}

interface StackScreenAnimationSlideFromMotionPresetConfig
  extends StackScreenAnimationSlideFromPresetConfig {
  distance?: StackScreenAnimationLength | undefined;
}

interface StackScreenAnimationFadeFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: StackScreenAnimationFadeFromPresetName;
  distance?: StackScreenAnimationLength | undefined;
}

interface StackScreenAnimationFadePresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: 'fade';
}

interface StackScreenAnimationIosFromPresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: StackScreenAnimationIosFromPresetName;
}

interface StackScreenAnimationNonePresetConfig {
  type: 'preset';
  name: 'none';
}

interface StackScreenAnimationDefaultPresetConfig {
  type: 'preset';
  name: 'default';
}

interface StackScreenAnimationAndroidActivityPresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: 'androidActivity';
}

interface StackScreenAnimationAndroidFullScreenSurfacePresetConfig
  extends StackScreenAnimationTimingOptions {
  type: 'preset';
  name: 'androidFullScreenSurface';
}

type StackScreenAnimationMotionPresetName =
  | 'none'
  | 'fade'
  | StackScreenAnimationSlideFromPresetName
  | StackScreenAnimationFadeFromPresetName;

type StackScreenAnimationMotionPresetConfig =
  | StackScreenAnimationSlideFromMotionPresetConfig
  | StackScreenAnimationFadeFromPresetConfig
  | StackScreenAnimationFadePresetConfig
  | StackScreenAnimationNonePresetConfig;

interface StackScreenAnimationTrackTiming {
  duration: number;
  delay?: number | undefined;
  easing?: StackScreenAnimationEasing | undefined;
}

interface StackScreenAnimationTrack extends StackScreenAnimationTrackTiming {
  from?: number | undefined;
  to?: number | undefined;
}

interface StackScreenAnimationTranslateTrack
  extends StackScreenAnimationTrackTiming {
  from?: StackScreenAnimationLength | undefined;
  to?: StackScreenAnimationLength | undefined;
}

interface StackScreenAnimationDimTrack extends StackScreenAnimationTrack {
  color?: ProcessedColorValue | null | undefined;
}

interface StackScreenAnimationCustomMotion {
  type: 'custom';
  translateX?: StackScreenAnimationTranslateTrack | undefined;
  translateY?: StackScreenAnimationTranslateTrack | undefined;
  opacity?: StackScreenAnimationTrack | undefined;
  scale?: StackScreenAnimationTrack | undefined;
  scaleX?: StackScreenAnimationTrack | undefined;
  scaleY?: StackScreenAnimationTrack | undefined;
  rotate?: StackScreenAnimationTrack | undefined;
  dim?: StackScreenAnimationDimTrack | undefined;
  cornerRadius?: StackScreenAnimationCornerRadius | undefined;
}

type StackScreenAnimationMotion =
  | StackScreenAnimationMotionPresetName
  | StackScreenAnimationMotionPresetConfig
  | StackScreenAnimationCustomMotion;

interface StackScreenAnimationCustomTransition {
  type: 'custom';
  enter?: StackScreenAnimationMotion | undefined;
  exit?: StackScreenAnimationMotion | undefined;
}

type StackScreenAnimationTransitionPresetName =
  | StackScreenAnimationMotionPresetName
  | StackScreenAnimationIosFromPresetName;

type StackScreenAnimationTransitionPresetConfig =
  | StackScreenAnimationSlideFromPresetConfig
  | StackScreenAnimationFadeFromPresetConfig
  | StackScreenAnimationFadePresetConfig
  | StackScreenAnimationIosFromPresetConfig
  | StackScreenAnimationNonePresetConfig;

type StackScreenAnimationTransition =
  | StackScreenAnimationTransitionPresetName
  | StackScreenAnimationTransitionPresetConfig
  | StackScreenAnimationCustomTransition;

interface StackScreenAnimationCustom {
  type: 'custom';
  push?: StackScreenAnimationTransition | undefined;
  pop?: StackScreenAnimationTransition | undefined;
}

type StackScreenAnimationPresetName =
  | StackScreenAnimationTransitionPresetName
  | 'default'
  | 'androidActivity'
  | 'androidFullScreenSurface';

type StackScreenAnimationPresetConfig =
  | StackScreenAnimationTransitionPresetConfig
  | StackScreenAnimationDefaultPresetConfig
  | StackScreenAnimationAndroidActivityPresetConfig
  | StackScreenAnimationAndroidFullScreenSurfacePresetConfig;

export type StackScreenAnimation =
  | StackScreenAnimationPresetName
  | StackScreenAnimationPresetConfig
  | StackScreenAnimationCustom;

interface StackScreenBackGestureAnimationCustom {
  type: 'custom';
  pop?: StackScreenAnimationTransition | undefined;
}

export type StackScreenBackGestureAnimation =
  | StackScreenAnimationPresetName
  | StackScreenAnimationPresetConfig
  | StackScreenBackGestureAnimationCustom;
