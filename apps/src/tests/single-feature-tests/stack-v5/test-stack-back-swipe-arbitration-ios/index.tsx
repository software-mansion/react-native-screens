import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { StackScreenAnimation } from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  StackContainerWithDynamicRouteConfigs,
  useStackRouteConfigContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';

const ROWS = Array.from({ length: 40 }, (_, index) => `Row ${index}`);

const ANIMATION_OPTIONS = [
  'default',
  'fade',
] as const satisfies readonly StackScreenAnimation[];
type AnimationOption = (typeof ANIMATION_OPTIONS)[number];

function TestStackBackSwipeArbitrationIOS() {
  return (
    <StackContainerWithDynamicRouteConfigs
      routeConfigs={[
        {
          name: 'Home',
          element: <HomeScreen />,
          options: { headerConfig: { title: 'Home' } },
        },
        {
          name: 'Controls',
          element: <ControlsScreen />,
          options: { headerConfig: { title: 'Controls' } },
        },
        {
          name: 'List',
          element: <ListScreen />,
          options: { headerConfig: { title: 'List' } },
        },
        {
          name: 'Nested',
          element: <NestedScreen />,
          options: { headerConfig: { title: 'Nested', hidden: true } },
        },
      ]}
    />
  );
}

// Every control is flush with the left screen edge, so a touch there lands on it.
function HomeScreen() {
  const { routeConfigs, updateRouteConfigWithOptions } =
    useStackRouteConfigContext();
  const animation = useAnimation();

  return (
    <View style={[styles.screen, styles.centered, styles.home]}>
      <Text selectable style={styles.selectable}>
        Hold me
      </Text>
      <SettingsPicker<AnimationOption>
        label="animation"
        value={animation}
        onValueChange={value =>
          routeConfigs.forEach(config =>
            updateRouteConfigWithOptions(config.name, { animation: value }),
          )
        }
        items={[...ANIMATION_OPTIONS]}
      />
      <StackNavigationButtons
        routeNames={['Controls', 'List', 'Nested']}
        isPopEnabled={false}
      />
    </View>
  );
}

function ControlsScreen() {
  const [isOn, setIsOn] = useState(false);

  return (
    <View style={[styles.screen, styles.controls]}>
      <SafeAreaView edges={{ top: true }} style={styles.screen}>
        <Switch style={styles.switch} value={isOn} onValueChange={setIsOn} />
        <Text style={styles.readout}>{`Switch: ${isOn ? 'on' : 'off'}`}</Text>
        <Pager />
      </SafeAreaView>
    </View>
  );
}

function Pager() {
  const { width } = useWindowDimensions();

  return (
    <ScrollView horizontal pagingEnabled style={styles.pager}>
      {['Page 1', 'Page 2'].map(page => (
        <View key={page} style={[styles.page, { width }]}>
          <Text style={styles.label}>{page}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function ListScreen() {
  return (
    <ScrollView
      style={styles.controls}
      contentInsetAdjustmentBehavior="automatic">
      {ROWS.map(row => (
        <Text key={row} style={styles.row}>
          {row}
        </Text>
      ))}
    </ScrollView>
  );
}

// The "Home" picker sets the same animation on every route, so the first route
// tells which one is set.
function useAnimation() {
  const { routeConfigs } = useStackRouteConfigContext();
  return (routeConfigs[0]?.options?.animation ?? 'default') as AnimationOption;
}

function NestedScreen() {
  const animation = useAnimation();

  return (
    <StackContainer
      routeConfigs={[
        {
          name: 'Inner Home',
          element: (
            <View style={[styles.screen, styles.centered, styles.innerHome]}>
              <StackNavigationButtons
                routeNames={['Inner Details']}
                isPopEnabled={false}
              />
            </View>
          ),
          options: { headerConfig: { title: 'Inner Home' } },
        },
        {
          name: 'Inner Details',
          element: <View style={[styles.screen, styles.controls]} />,
          options: { animation, headerConfig: { title: 'Inner Details' } },
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  home: {
    backgroundColor: Colors.YellowLight100,
  },
  innerHome: {
    backgroundColor: Colors.GreenLight100,
  },
  selectable: {
    alignSelf: 'stretch',
    padding: 24,
    marginBottom: 24,
    fontSize: 18,
    backgroundColor: Colors.BlueLight40,
  },
  controls: {
    backgroundColor: Colors.BlueLight40,
  },
  switch: {
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  readout: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  pager: {
    flexGrow: 0,
    height: 160,
    backgroundColor: Colors.GreenLight100,
  },
  page: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    padding: 16,
  },
});

export default createScenario(
  TestStackBackSwipeArbitrationIOS,
  scenarioDescription,
);
