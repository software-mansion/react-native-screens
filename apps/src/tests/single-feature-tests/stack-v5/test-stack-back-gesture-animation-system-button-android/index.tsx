import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type {
  StackScreenAnimationEasing,
  StackScreenBackGestureAnimation,
} from 'react-native-screens';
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

const TURNS_BACK: StackScreenAnimationEasing = [0.3, 2, 0.7, -1];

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
              routeNames={['Blue', 'Red']}
            />
          ),
          options: { headerConfig: { title: 'Home' } },
        },
        {
          name: 'Blue',
          element: (
            <RouteScreen
              name="Blue"
              color={Colors.BlueLight100}
              labels={[
                'animation: slide down',
                'backGestureAnimation: fade and shrink',
              ]}
            />
          ),
          options: {
            headerConfig: { title: 'Blue' },
            animation: 'slideFromBottom',
            backGestureAnimation: FADE_AND_SHRINK,
          },
        },
        {
          name: 'Red',
          element: (
            <RouteScreen
              name="Red"
              color={Colors.RedLight100}
              labels={[
                'animation: slide right',
                'backGestureEasing: turns back',
              ]}
            />
          ),
          options: {
            headerConfig: { title: 'Red' },
            animation: 'slideFromRight',
            backGestureEasing: TURNS_BACK,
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
  labels = [],
}: {
  name: string;
  color: string;
  routeNames?: string[];
  labels?: string[];
}) {
  return (
    <CenteredLayoutView style={{ backgroundColor: color }}>
      <StackRouteInformation routeName={name} />
      {labels.length > 0 && (
        <View style={styles.labels}>
          {labels.map(label => (
            <Text key={label}>{label}</Text>
          ))}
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
