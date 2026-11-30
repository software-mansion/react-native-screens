import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { AnimationPresetPlayground } from '@apps/tests/shared/components/stack-v5/AnimationPresetPlayground';

function TestStackInteractivePopRtlIOS() {
  return (
    <AnimationPresetPlayground
      animationOptions={['fade']}
      initialAnimation="fade"
      withDirectionPicker
    />
  );
}

export default createScenario(
  TestStackInteractivePopRtlIOS,
  scenarioDescription,
);
