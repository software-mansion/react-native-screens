import React, { createContext, useCallback, useContext, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  type SafeAreaViewInsets,
} from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
  type StackRouteOptions,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import {
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';

type Readout = { total: SafeAreaViewInsets; events: number };

type ReadoutsContextValue = {
  readouts: Record<string, Readout>;
  onInsetsChange: (screen: string, total: SafeAreaViewInsets) => void;
};

const PUSHED_SCREENS = ['SafeAreaView', 'SafeAreaProvider', 'ScrollView'];

// The stack in the second tab ends above the tab bar, so it gets no bottom inset.
const PLAIN_BAR_HEIGHT = 150;

const ReadoutsContext = createContext<ReadoutsContextValue>({
  readouts: {},
  onInsetsChange: () => {},
});

function screenOptions(title: string): StackRouteOptions {
  return {
    // Slow enough to see a jump of the content.
    animation: { type: 'preset', name: 'slideFromRight', duration: 1500 },
    headerConfig: { title, android: { layoutMode: 'overlay' } },
  };
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'First',
    element: <FirstScreen />,
    options: screenOptions('First'),
  },
  {
    name: 'SafeAreaView',
    element: <SafeAreaViewScreen />,
    options: screenOptions('SafeAreaView'),
  },
  {
    name: 'SafeAreaProvider',
    element: <SafeAreaProviderScreen />,
    options: screenOptions('SafeAreaProvider'),
  },
  {
    name: 'ScrollView',
    element: <ScrollViewScreen />,
    options: screenOptions('ScrollView'),
  },
];

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'TabBar',
    element: <StackWithReadouts />,
    options: { title: 'Tab bar', safeAreaConfiguration: { edges: {} } },
  },
  {
    name: 'PlainBar',
    element: <StackAbovePlainBar />,
    options: { title: 'Plain bar', safeAreaConfiguration: { edges: {} } },
  },
];

// Keeps the readouts above the stack, so the first screen shows them for a closed screen.
function StackWithReadouts() {
  const [readouts, setReadouts] = useState<Record<string, Readout>>({});

  const onInsetsChange = useCallback(
    (screen: string, total: SafeAreaViewInsets) =>
      setReadouts(previous => ({
        ...previous,
        [screen]: { total, events: (previous[screen]?.events ?? 0) + 1 },
      })),
    [],
  );

  return (
    <ReadoutsContext.Provider value={{ readouts, onInsetsChange }}>
      <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />
    </ReadoutsContext.Provider>
  );
}

function StackAbovePlainBar() {
  return (
    <View style={styles.fill}>
      <View style={styles.fill}>
        <StackWithReadouts />
      </View>
      <View style={styles.plainBar} />
    </View>
  );
}

function FirstScreen() {
  const { push } = useStackNavigationContext();

  return (
    <View style={styles.screen}>
      <ScreenContent screen="First">
        {PUSHED_SCREENS.map(screen => (
          <Button
            key={screen}
            title={`Push ${screen}`}
            onPress={() => push(screen)}
          />
        ))}
      </ScreenContent>
    </View>
  );
}

function SafeAreaViewScreen() {
  return (
    <View style={styles.screen}>
      <ScreenContent screen="SafeAreaView" />
    </View>
  );
}

function SafeAreaProviderScreen() {
  return (
    <View style={styles.screen}>
      <SafeAreaProvider
        safeAreaProviderId="provider"
        additionalSafeAreaInsets={{ bottom: 40 }}
        style={styles.fill}>
        <ScreenContent screen="SafeAreaProvider" />
      </SafeAreaProvider>
    </View>
  );
}

function ScreenContent({
  screen,
  children,
}: {
  screen: string;
  children?: React.ReactNode;
}) {
  const { readouts, onInsetsChange } = useContext(ReadoutsContext);

  return (
    <SafeAreaView
      edges={{ top: 'additive', bottom: 'additive' }}
      style={styles.safeAreaView}
      onInsetsChange={event => onInsetsChange(screen, event.nativeEvent.total)}>
      <View style={styles.content}>
        <Text style={styles.label}>content top</Text>
        <View style={styles.fill}>
          {Object.entries(readouts).map(([name, { total, events }]) => (
            <Text key={name} style={styles.readout}>
              {`${name}: top ${Math.round(total.top)} ` +
                `bottom ${Math.round(total.bottom)}, events ${events}`}
            </Text>
          ))}
          {children}
        </View>
        <Text style={styles.label}>content bottom</Text>
      </View>
    </SafeAreaView>
  );
}

function ScrollViewScreen() {
  return (
    <View style={styles.screen} collapsable={false}>
      <ScrollView
        style={styles.fill}
        contentInsetAdjustmentBehavior="automatic">
        {Array.from({ length: 30 }, (_, index) => (
          <Text key={index} style={styles.row}>{`row ${index + 1}`}</Text>
        ))}
      </ScrollView>
    </View>
  );
}

function TestSavStackInsetsDuringTransitionSavInStack() {
  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackInsetsDuringTransitionSavInStack,
  scenarioDescription,
);

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    gap: 8,
    backgroundColor: 'white',
  },
  label: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
  readout: {
    padding: 8,
    fontSize: 14,
  },
  row: {
    height: 60,
    padding: 8,
    fontSize: 14,
    backgroundColor: Colors.GreenLight40,
  },
  plainBar: {
    height: PLAIN_BAR_HEIGHT,
    backgroundColor: Colors.BlueLight60,
  },
});
