import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import type {
  StackDirection,
  StackScreenAnimation,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { StackContainer } from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';
import { StackRouteInformation } from '@apps/tests/shared/components/stack-v5/StackRouteInformation';

const SLOW_ACTIVITY: StackScreenAnimation = {
  type: 'preset',
  name: 'androidActivity',
  duration: 2000,
  easing: 'linear',
};

const WARM_COLORS = [
  Colors.RedLight100,
  Colors.YellowLight100,
  Colors.RedLight40,
  Colors.YellowLight40,
];

const COOL_COLORS = [
  Colors.BlueLight100,
  Colors.GreenLight100,
  Colors.PurpleLight100,
  Colors.BlueLight40,
];

const LONG_TEXT =
  'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. '.repeat(
    5,
  );

function TestStackAnimationEdgeExtensionAndroid() {
  const [direction, setDirection] = React.useState<StackDirection>('ltr');

  return (
    <StackContainer
      direction={direction}
      routeConfigs={[
        {
          name: 'Home',
          element: (
            <BandsScreen
              name="Home"
              colors={WARM_COLORS}
              routeNames={['Details', 'NestedHost']}
              isPopEnabled={false}>
              <SettingsPicker<StackDirection>
                label="direction"
                value={direction}
                onValueChange={setDirection}
                items={['ltr', 'rtl']}
              />
            </BandsScreen>
          ),
          options: { headerConfig: { title: 'Home', hidden: true } },
        },
        {
          name: 'Details',
          element: <BandsScreen name="Details" colors={COOL_COLORS} />,
          options: {
            animation: SLOW_ACTIVITY,
            headerConfig: { title: 'Details', hidden: true },
          },
        },
        {
          name: 'NestedHost',
          element: <NestedHostScreen />,
          options: {
            animation: 'none',
            headerConfig: { title: 'NestedHost', hidden: true },
          },
        },
      ]}
    />
  );
}

function NestedHostScreen() {
  return (
    <View style={styles.nestedHost}>
      {/* The stack is drawn at twice its offset in the native parent, so it gets a parent of its own. */}
      <View style={styles.nestedArea} collapsable={false}>
        <StackContainer
          routeConfigs={[
            {
              name: 'NestedHome',
              element: (
                <BandsScreen
                  name="NestedHome"
                  colors={WARM_COLORS}
                  routeNames={['NestedDetails']}
                />
              ),
              options: { headerConfig: { title: 'NestedHome', hidden: true } },
            },
            {
              name: 'NestedDetails',
              element: (
                <BandsScreen name="NestedDetails" colors={COOL_COLORS} />
              ),
              options: {
                animation: SLOW_ACTIVITY,
                headerConfig: { title: 'NestedDetails', hidden: true },
              },
            },
          ]}
        />
      </View>
    </View>
  );
}

function BandsScreen({
  name,
  colors,
  routeNames = [],
  isPopEnabled = true,
  children,
}: {
  name: string;
  colors: string[];
  routeNames?: string[];
  isPopEnabled?: boolean;
  children?: React.ReactNode;
}) {
  const [height, setHeight] = React.useState(0);

  return (
    <View
      style={styles.screen}
      onLayout={event => setHeight(event.nativeEvent.layout.height)}>
      <ScrollView persistentScrollbar>
        {/* Taller than the screen, so that there is a scrollbar. */}
        <View style={{ height: height * 1.25 }}>
          <View style={[styles.band, { backgroundColor: colors[0] }]} />
          <Image
            style={styles.photo}
            source={require('@assets/trees.jpg')}
            resizeMode="cover"
          />
          <View style={[styles.band, { backgroundColor: colors[1] }]} />
          <View style={[styles.band, { backgroundColor: colors[2] }]} />
          <View style={{ backgroundColor: colors[3] }}>
            <Text style={styles.text} numberOfLines={4} ellipsizeMode="clip">
              {LONG_TEXT}
            </Text>
          </View>
          <BlinkingBand />
          <View style={[styles.band, { backgroundColor: colors[0] }]} />
          <View style={[styles.band, { backgroundColor: colors[1] }]} />
        </View>
      </ScrollView>
      <View style={styles.cardArea} pointerEvents="box-none">
        <View style={styles.card}>
          <StackRouteInformation routeName={name} />
          {children}
          <StackNavigationButtons
            isPopEnabled={isPopEnabled}
            routeNames={routeNames}
          />
        </View>
      </View>
    </View>
  );
}

function BlinkingBand() {
  const [isDark, setIsDark] = React.useState(true);

  React.useEffect(() => {
    const interval = setInterval(() => setIsDark(value => !value), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View
      style={[styles.band, { backgroundColor: isDark ? 'black' : 'white' }]}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  band: {
    flex: 1,
  },
  photo: {
    flex: 2,
    width: '100%',
  },
  // Wider than the screen, so that both edges cut through the lines.
  text: {
    width: '140%',
    marginLeft: '-20%',
    fontSize: 28,
    lineHeight: 32,
  },
  cardArea: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'white',
  },
  nestedHost: {
    flex: 1,
    paddingHorizontal: 60,
    paddingVertical: 120,
    backgroundColor: Colors.GreenLight40,
  },
  nestedArea: {
    flex: 1,
  },
});

export default createScenario(
  TestStackAnimationEdgeExtensionAndroid,
  scenarioDescription,
);
