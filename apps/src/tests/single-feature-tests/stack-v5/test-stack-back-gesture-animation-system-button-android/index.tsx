import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StackScreenBackGestureAnimation } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { StackContainer } from '@apps/shared/containers/stack';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';
import { StackRouteInformation } from '@apps/tests/shared/components/stack-v5/StackRouteInformation';

const FADE_AND_SHRINK: StackScreenBackGestureAnimation = {
  type: 'custom',
  pop: {
    type: 'custom',
    exit: {
      type: 'custom',
      opacity: { to: 0, duration: 400 },
      scale: { to: 0.8, duration: 400 },
    },
  },
};

function TestStackBackGestureAnimationSystemButtonAndroid() {
  return (
    <StackContainer
      routeConfigs={[
        {
          name: 'Home',
          element: (
            <RouteScreen
              name="Home"
              color={Colors.YellowLight100}
              routeNames={['Blue']}
            />
          ),
          options: { headerConfig: { title: 'Home' } },
        },
        {
          name: 'Blue',
          element: <RouteScreen name="Blue" color={Colors.BlueLight100} />,
          options: {
            headerConfig: { title: 'Blue' },
            animation: 'slideFromBottom',
            backGestureAnimation: FADE_AND_SHRINK,
          },
        },
      ]}
    />
  );
}

function RouteScreen({
  name,
  color,
  routeNames = [],
}: {
  name: string;
  color: string;
  routeNames?: string[];
}) {
  return (
    <CenteredLayoutView style={{ backgroundColor: color }}>
      <StackRouteInformation routeName={name} />
      {name !== 'Home' && (
        <View style={styles.labels}>
          <Text>animation: slide down</Text>
          <Text>backGestureAnimation: fade and shrink</Text>
        </View>
      )}
      <StackNavigationButtons isPopEnabled={false} routeNames={routeNames} />
    </CenteredLayoutView>
  );
}

const styles = StyleSheet.create({
  labels: {
    alignItems: 'center',
    marginVertical: 12,
  },
});

export default createScenario(
  TestStackBackGestureAnimationSystemButtonAndroid,
  scenarioDescription,
);
