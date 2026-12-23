import React from 'react';
import { processColor } from 'react-native';
import type {
  StackScreenAnimation as NativeAnimation,
  StackScreenBackGestureAnimation as NativeBackGestureAnimation,
} from '../../../fabric/stack/StackScreenAnimationTypes';
import { useRenderDebugInfo } from '../../../private';
import type { NativeEventHandler } from '../../shared/types';
import type {
  OnDismissEventPayload,
  StackScreenProps,
} from './StackScreen.types';
import type {
  StackScreenAnimation,
  StackScreenAnimationDimTrack,
  StackScreenAnimationDimTrackSequence,
  StackScreenAnimationMotion,
  StackScreenBackGestureAnimation,
  StackScreenAnimationTransition,
} from './animation';

type StackScreenConfig = Pick<
  StackScreenProps,
  | 'screenKey'
  | 'onDismiss'
  | 'onNativeDismiss'
  | 'animation'
  | 'backGestureAnimation'
>;

export function useStackScreen({
  screenKey,
  onDismiss,
  onNativeDismiss,
  animation,
  backGestureAnimation,
}: StackScreenConfig) {
  const onDismissWrapper = React.useCallback<
    NativeEventHandler<OnDismissEventPayload>
  >(
    event => {
      if (event.nativeEvent.isNativeDismiss) {
        onNativeDismiss?.(screenKey);
      } else {
        onDismiss?.(screenKey);
      }
    },
    [onDismiss, onNativeDismiss, screenKey],
  );

  const componentRef = useRenderDebugInfo(
    React.useMemo(() => `StackScreen (${screenKey})`, [screenKey]),
  );

  const nativeAnimation = React.useMemo(
    () => parseAnimationToNativeProp(animation),
    [animation],
  );

  const nativeBackGestureAnimation = React.useMemo(
    () => parseBackGestureAnimationToNativeProp(backGestureAnimation),
    [backGestureAnimation],
  );

  return {
    componentRef,
    onDismissWrapper,
    nativeAnimation,
    nativeBackGestureAnimation,
  };
}

type NativeTransition = Extract<NativeAnimation, { type: 'custom' }>['push'];
type NativeMotion = Extract<NativeTransition, { type: 'custom' }>['enter'];
type NativeDim = NonNullable<Extract<NativeMotion, { type: 'custom' }>['dim']>;

// Only the `color` of a `dim` track needs processing; `null` reaches native as an omitted value.
function parseAnimationToNativeProp(
  animation: StackScreenAnimation | undefined,
): NativeAnimation | undefined {
  if (
    animation == null ||
    typeof animation !== 'object' ||
    animation.type !== 'custom'
  ) {
    return animation;
  }
  return {
    ...animation,
    push: parseTransitionToNativeProp(animation.push),
    pop: parseTransitionToNativeProp(animation.pop),
  };
}

function parseBackGestureAnimationToNativeProp(
  animation: StackScreenBackGestureAnimation | undefined,
): NativeBackGestureAnimation | undefined {
  if (
    animation == null ||
    typeof animation !== 'object' ||
    animation.type !== 'custom'
  ) {
    return animation;
  }
  return { ...animation, pop: parseTransitionToNativeProp(animation.pop) };
}

function parseTransitionToNativeProp(
  transition: StackScreenAnimationTransition | undefined,
): NativeTransition {
  if (
    transition == null ||
    typeof transition !== 'object' ||
    transition.type !== 'custom'
  ) {
    return transition;
  }
  return {
    ...transition,
    enter: parseMotionToNativeProp(transition.enter),
    exit: parseMotionToNativeProp(transition.exit),
  };
}

function parseMotionToNativeProp(
  motion: StackScreenAnimationMotion | undefined,
): NativeMotion {
  if (
    motion == null ||
    typeof motion !== 'object' ||
    motion.type !== 'custom'
  ) {
    return motion;
  }
  const { dim, ...tracks } = motion;
  if (dim == null) {
    return tracks;
  }
  return { ...tracks, dim: parseDimToNativeProp(dim) };
}

function parseDimToNativeProp(
  dim: StackScreenAnimationDimTrack | StackScreenAnimationDimTrackSequence,
): NativeDim {
  if (isDimTrackSequence(dim)) {
    const [first, ...steps] = dim;
    // Plain JS can pass a list without a first track; native warns about it.
    if (typeof first !== 'object' || first === null) {
      return dim as NativeDim;
    }
    return [{ ...first, color: processColor(first.color) }, ...steps];
  }
  return { ...dim, color: processColor(dim.color) };
}

// `Array.isArray` does not narrow a readonly tuple out of the union.
function isDimTrackSequence(
  dim: StackScreenAnimationDimTrack | StackScreenAnimationDimTrackSequence,
): dim is StackScreenAnimationDimTrackSequence {
  return Array.isArray(dim);
}
