import React, { useLayoutEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import type {
  StackHeaderConfigProps,
  StackHeaderConfigItemAxisBehaviorIOS,
} from 'react-native-screens/components/stack/header';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';
import { Button } from '@apps/shared';
import { scenarioDescription } from './scenario-description';

const AXIS_BEHAVIORS: StackHeaderConfigItemAxisBehaviorIOS[] = [
  'automatic',
  'verticalPreferred',
  'horizontalOnly',
];

function buildHeaderConfig(
  squareAxisBehavior: StackHeaderConfigItemAxisBehaviorIOS,
  searchAxisBehavior: StackHeaderConfigItemAxisBehaviorIOS,
): StackHeaderConfigProps {
  return {
    title: 'Axis behavior',
    ios: {
      trailingItems: [
        {
          type: 'custom',
          id: 'square',
          axisBehavior: squareAxisBehavior,
          render: () => (
            <PressableWithFeedback
              testID="header-square-item"
              style={{ width: 30, height: 30 }}
            />
          ),
        },
        {
          type: 'button',
          id: 'search',
          title: 'Search',
          icon: { type: 'sfSymbol', name: 'magnifyingglass' },
          axisBehavior: searchAxisBehavior,
        },
      ],
    },
  };
}

function AxisBehaviorScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const [squareAxisBehaviorIndex, setSquareAxisBehaviorIndex] = useState(0);
  const [searchAxisBehaviorIndex, setSearchAxisBehaviorIndex] = useState(0);
  const squareAxisBehavior = AXIS_BEHAVIORS[squareAxisBehaviorIndex]!;
  const searchAxisBehavior = AXIS_BEHAVIORS[searchAxisBehaviorIndex]!;

  const headerConfig = useMemo(
    () => buildHeaderConfig(squareAxisBehavior, searchAxisBehavior),
    [squareAxisBehavior, searchAxisBehavior],
  );

  useLayoutEffect(() => {
    setRouteOptions(routeKey, { headerConfig });
  }, [headerConfig, setRouteOptions, routeKey]);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <Button
        testID="toggle-square-axis-behavior-button"
        title={`square axisBehavior: ${squareAxisBehavior}`}
        onPress={() =>
          setSquareAxisBehaviorIndex(
            index => (index + 1) % AXIS_BEHAVIORS.length,
          )
        }
      />
      <Button
        testID="toggle-search-axis-behavior-button"
        title={`search axisBehavior: ${searchAxisBehavior}`}
        onPress={() =>
          setSearchAxisBehaviorIndex(
            index => (index + 1) % AXIS_BEHAVIORS.length,
          )
        }
      />
    </ScrollView>
  );
}

export function TestStackHeaderItemAxisBehaviorIOS() {
  return (
    <StackContainer
      routeConfigs={[{ name: 'Home', element: <AxisBehaviorScreen /> }]}
    />
  );
}

export default createScenario(
  TestStackHeaderItemAxisBehaviorIOS,
  scenarioDescription,
);
