import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  AnimationPresetPlayground,
  type AnimationPresetOption,
} from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';

const ANIMATION_OPTIONS = [
  'slideFromRight',
  'default',
] satisfies readonly AnimationPresetOption[];

function TestStackSwipeWhileSettlingBackIOS() {
  return (
    <AnimationPresetPlayground
      animationOptions={ANIMATION_OPTIONS}
      initialAnimation="slideFromRight"
      withHeaderPicker
    />
  );
}

export default createScenario(
  TestStackSwipeWhileSettlingBackIOS,
  scenarioDescription,
);
