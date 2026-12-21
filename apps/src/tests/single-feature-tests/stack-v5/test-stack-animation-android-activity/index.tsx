import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  AnimationPresetPlayground,
  type AnimationPresetOption,
} from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';

const ANIMATION_OPTIONS = [
  'androidActivity',
  {
    label: 'androidActivity 2000 ms linear',
    animation: {
      type: 'preset',
      name: 'androidActivity',
      duration: 2000,
      easing: 'linear',
    },
  },
] satisfies readonly AnimationPresetOption[];

function TestStackAnimationAndroidActivity() {
  return (
    <AnimationPresetPlayground
      animationOptions={ANIMATION_OPTIONS}
      initialAnimation="androidActivity"
      withHeaderPicker
    />
  );
}

export default createScenario(
  TestStackAnimationAndroidActivity,
  scenarioDescription,
);
