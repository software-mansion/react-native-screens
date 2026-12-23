import type {
  StackScreenAnimation,
  StackScreenAnimationCornerRadius,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  AnimationPresetPlayground,
  type AnimationPresetOption,
} from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';
import React from 'react';
import { Colors } from '@apps/shared/styling';

const SLOW = { duration: 2000 } as const;

// The covered screen shrinks and darkens, so its rounded corners show against the background.
function card(
  cornerRadius: StackScreenAnimationCornerRadius,
): StackScreenAnimation {
  return {
    type: 'custom',
    push: {
      type: 'custom',
      enter: {
        type: 'custom',
        translateX: { from: '100%', ...SLOW },
        cornerRadius,
      },
      exit: {
        type: 'custom',
        scale: { to: 0.9, ...SLOW },
        dim: { to: 0.3, ...SLOW },
        cornerRadius,
      },
    },
    pop: {
      type: 'custom',
      enter: {
        type: 'custom',
        scale: { from: 0.9, ...SLOW },
        dim: { from: 0.3, ...SLOW },
        cornerRadius,
      },
      exit: {
        type: 'custom',
        translateX: { to: '100%', ...SLOW },
        cornerRadius,
      },
    },
  };
}

const ANIMATION_OPTIONS = [
  { label: 'card 100, 2000 ms', animation: card(100) },
  { label: 'card system, 2000 ms', animation: card('system') },
  {
    label: 'only the moving screen 100',
    animation: {
      type: 'custom',
      push: {
        type: 'custom',
        enter: {
          type: 'custom',
          translateX: { from: '100%', ...SLOW },
          cornerRadius: 100,
        },
        exit: { type: 'custom', scale: { to: 0.9, ...SLOW } },
      },
      pop: {
        type: 'custom',
        enter: { type: 'custom', scale: { from: 0.9, ...SLOW } },
        exit: {
          type: 'custom',
          translateX: { to: '100%', ...SLOW },
          cornerRadius: 100,
        },
      },
    },
  },
  {
    label: 'invalid: cornerRadius -8',
    // The types accept any number; the native range check falls back to `default`.
    animation: card(-8),
  },
] satisfies readonly AnimationPresetOption[];

function TestStackAnimationCornerRadiusAndroid() {
  return (
    <AnimationPresetPlayground
      animationOptions={ANIMATION_OPTIONS}
      initialAnimation="card 100, 2000 ms"
      withHeaderPicker
      backgroundColor={Colors.PurpleLight100}
    />
  );
}

export default createScenario(
  TestStackAnimationCornerRadiusAndroid,
  scenarioDescription,
);
