import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import type {
  StackScreenAnimation,
  StackScreenAnimationEasing,
  StackScreenBackGestureAnimation,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';
import { StackRouteInformation } from '@apps/tests/shared/components/stack-v5/StackRouteInformation';

const SLIDE_DOWN: StackScreenAnimation = 'slideFromBottom';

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

const SLIDE_RIGHT: StackScreenBackGestureAnimation = 'slideFromRight';

const ROUNDED_WITH_DIM: StackScreenBackGestureAnimation = {
  type: 'custom',
  pop: {
    type: 'custom',
    enter: { type: 'custom', dim: { from: 0.5, to: 0, duration: 400 } },
    exit: {
      type: 'custom',
      translateX: { to: '100%', duration: 400 },
      cornerRadius: 'system',
    },
  },
};

const SLOW_SLIDE_RIGHT: StackScreenAnimation = {
  type: 'custom',
  push: 'slideFromRight',
  pop: {
    type: 'custom',
    exit: {
      type: 'custom',
      translateX: { to: '100%', duration: 2000, easing: 'linear' },
    },
  },
};

const FAST_START: StackScreenAnimationEasing = [0.1, 0.1, 0, 1];

function labelOf(
  value: StackScreenAnimation | StackScreenBackGestureAnimation | undefined,
) {
  switch (value) {
    case undefined:
      return 'not set';
    case SLIDE_DOWN:
      return 'slide down';
    case FADE_AND_SHRINK:
      return 'fade and shrink';
    case SLOW_SLIDE_RIGHT:
      return 'slow slide right';
    case SLIDE_RIGHT:
      return 'slide right';
    case ROUNDED_WITH_DIM:
      return 'rounded corners and dim';
    case 'none':
      return 'none';
    case 'default':
      return 'default';
    case 'androidFullScreenSurface':
      return 'full screen surface';
    default:
      return 'custom';
  }
}

function easingLabelOf(value: StackScreenAnimationEasing | undefined) {
  switch (value) {
    case undefined:
      return 'not set';
    case FAST_START:
      return 'fast start';
    case 'linear':
      return 'linear';
    default:
      return 'custom';
  }
}

function TestStackBackGestureAnimation() {
  return (
    <StackContainer
      routeConfigs={[
        {
          name: 'Home',
          element: (
            <RouteScreen
              name="Home"
              color={Colors.YellowLight100}
              routeNames={[
                'Blue',
                'Red',
                'Purple',
                'Green',
                'Navy',
                'Pink',
                'Mint',
              ]}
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
              hasGestureControls
            />
          ),
          options: {
            headerConfig: { title: 'Blue' },
            animation: SLIDE_DOWN,
            backGestureAnimation: FADE_AND_SHRINK,
          },
        },
        {
          name: 'Red',
          element: <RouteScreen name="Red" color={Colors.RedLight100} />,
          options: { headerConfig: { title: 'Red' }, animation: SLIDE_DOWN },
        },
        {
          name: 'Purple',
          element: <RouteScreen name="Purple" color={Colors.PurpleLight100} />,
          options: {
            headerConfig: { title: 'Purple' },
            backGestureAnimation: ROUNDED_WITH_DIM,
          },
        },
        {
          name: 'Green',
          element: <RouteScreen name="Green" color={Colors.GreenLight100} />,
          options: {
            headerConfig: { title: 'Green' },
            backGestureAnimation: 'none',
          },
        },
        {
          name: 'Navy',
          element: <RouteScreen name="Navy" color={Colors.NavyLight40} />,
          options: {
            headerConfig: { title: 'Navy' },
            animation: SLIDE_DOWN,
            backGestureAnimation: 'default',
            backGestureEasing: FAST_START,
          },
        },
        {
          name: 'Pink',
          element: <RouteScreen name="Pink" color={Colors.RedLight40} />,
          options: {
            headerConfig: { title: 'Pink' },
            animation: SLOW_SLIDE_RIGHT,
            backGestureEasing: FAST_START,
          },
        },
        {
          name: 'Mint',
          element: (
            <RouteScreen
              name="Mint"
              color={Colors.GreenLight40}
              hasEasingControl
            />
          ),
          options: {
            headerConfig: { title: 'Mint' },
            animation: 'androidFullScreenSurface',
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
  hasGestureControls = false,
  hasEasingControl = false,
}: {
  name: string;
  color: string;
  routeNames?: string[];
  hasGestureControls?: boolean;
  hasEasingControl?: boolean;
}) {
  const { routeKey, routeOptions, setRouteOptions } =
    useStackNavigationContext();

  return (
    <CenteredLayoutView style={{ backgroundColor: color }}>
      <StackRouteInformation routeName={name} />
      {name !== 'Home' && (
        <View style={styles.labels}>
          <Text>animation: {labelOf(routeOptions.animation)}</Text>
          <Text>
            backGestureAnimation: {labelOf(routeOptions.backGestureAnimation)}
          </Text>
          <Text>
            backGestureEasing: {easingLabelOf(routeOptions.backGestureEasing)}
          </Text>
        </View>
      )}
      {hasGestureControls && (
        <>
          <Button
            title="Gesture: slide right"
            onPress={() =>
              setRouteOptions(routeKey, { backGestureAnimation: SLIDE_RIGHT })
            }
          />
          <Button
            title="Gesture: not set"
            onPress={() =>
              setRouteOptions(routeKey, { backGestureAnimation: undefined })
            }
          />
        </>
      )}
      {hasEasingControl && (
        <Button
          title="Gesture easing: linear"
          onPress={() =>
            setRouteOptions(routeKey, { backGestureEasing: 'linear' })
          }
        />
      )}
      <StackNavigationButtons
        isPopEnabled={name !== 'Home'}
        routeNames={routeNames}
      />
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
  TestStackBackGestureAnimation,
  scenarioDescription,
);
