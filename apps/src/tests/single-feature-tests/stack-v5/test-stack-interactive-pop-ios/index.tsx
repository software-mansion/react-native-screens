import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  AnimationPresetPlayground,
  type AnimationPresetOption,
} from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';

const DURATION = { duration: 350 };

// 2000 ms and 100 ms show that the swipe settles in the same time whatever the
// animation's duration.
const ANIMATION_OPTIONS = [
  'fade',
  'slideFromTrailing',
  {
    label: 'slideFromRight 2000 ms',
    animation: { type: 'preset', name: 'slideFromRight', duration: 2000 },
  },
  {
    label: 'slideFromRight 100 ms',
    animation: { type: 'preset', name: 'slideFromRight', duration: 100 },
  },
  {
    label: 'slideFromRight decelerateQuint',
    animation: {
      type: 'preset',
      name: 'slideFromRight',
      easing: 'decelerateQuint',
    },
  },
  {
    label: 'slide + dim 50%',
    animation: {
      type: 'custom',
      push: {
        type: 'custom',
        enter: { type: 'custom', translateX: { from: '100%', ...DURATION } },
        exit: { type: 'custom', dim: { to: 0.5, ...DURATION } },
      },
      pop: {
        type: 'custom',
        enter: { type: 'custom', dim: { from: 0.5, ...DURATION } },
        exit: { type: 'custom', translateX: { to: '100%', ...DURATION } },
      },
    },
  },
  'default',
  'none',
] satisfies readonly AnimationPresetOption[];

function TestStackInteractivePopIOS() {
  return (
    <AnimationPresetPlayground
      animationOptions={ANIMATION_OPTIONS}
      initialAnimation="fade"
      withHeaderPicker
      withDirectionPicker
    />
  );
}

export default createScenario(TestStackInteractivePopIOS, scenarioDescription);
