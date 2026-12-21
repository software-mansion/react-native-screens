import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  AnimationPresetPlayground,
  type AnimationPresetOption,
} from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';

const ANIMATION_OPTIONS = [
  'androidFullScreenSurface',
  {
    label: 'androidFullScreenSurface 2000 ms linear',
    animation: {
      type: 'preset',
      name: 'androidFullScreenSurface',
      duration: 2000,
      easing: 'linear',
    },
  },
] satisfies readonly AnimationPresetOption[];

function TestStackAnimationAndroidFullScreenSurface() {
  return (
    <AnimationPresetPlayground
      animationOptions={ANIMATION_OPTIONS}
      initialAnimation="androidFullScreenSurface"
    />
  );
}

export default createScenario(
  TestStackAnimationAndroidFullScreenSurface,
  scenarioDescription,
);
