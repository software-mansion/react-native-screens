import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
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
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type BarVisibility = 'hidden' | 'shown';

const BAR_VISIBILITIES: BarVisibility[] = ['hidden', 'shown'];

const BAR_HEIGHT = 60;

const SECOND_ROUTE_NAME = 'Second';

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'First',
    element: <StackScreen pushedRouteName={SECOND_ROUTE_NAME} />,
    options: {
      headerConfig: { title: 'First', android: { layoutMode: 'inline' } },
    },
  },
  {
    name: SECOND_ROUTE_NAME,
    element: <StackScreen />,
    options: {
      headerConfig: { title: 'Second', android: { layoutMode: 'overlay' } },
    },
  },
];

function StackScreen({ pushedRouteName }: { pushedRouteName?: string }) {
  const { push } = useStackNavigationContext();
  const [bar, setBar] = useState<BarVisibility>('hidden');
  const [total, setTotal] = useState<SafeAreaViewInsets>();

  return (
    <View style={styles.screen}>
      <SafeAreaProvider
        safeAreaProviderId="stack-screen"
        additionalSafeAreaInsets={{
          top: bar === 'shown' ? BAR_HEIGHT : 0,
        }}
        style={styles.safeAreaProvider}>
        <SafeAreaView
          edges={{ top: 'additive', bottom: 'additive' }}
          style={styles.safeAreaView}
          onInsetsChange={event => setTotal(event.nativeEvent.total)}>
          <View style={styles.content}>
            <Text style={styles.readout}>content top</Text>
            <Text style={styles.readout}>
              {total
                ? `total: top ${Math.round(total.top)} ` +
                  `bottom ${Math.round(total.bottom)}`
                : 'total: …'}
            </Text>
            <View style={styles.pickers}>
              <SettingsPicker<BarVisibility>
                label="Bar"
                value={bar}
                onValueChange={setBar}
                items={BAR_VISIBILITIES}
                closeOnSelect
              />
              {pushedRouteName !== undefined && (
                <Button
                  title="Push the second screen"
                  onPress={() => push(pushedRouteName)}
                />
              )}
            </View>
            <Text style={styles.readout}>content bottom</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
      {bar === 'shown' && (
        // Outside of the provider, so it gets only the inset of the header.
        <SafeAreaView edges={{ top: 'additive' }} style={styles.barPosition}>
          <View style={styles.bar}>
            <Text style={styles.barText}>Bar below the header</Text>
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}

function TestSavStackProviderAdditionalInsetsProviderInStack() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestSavStackProviderAdditionalInsetsProviderInStack,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  safeAreaProvider: {
    flex: 1,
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
  pickers: {
    flex: 1,
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
  barPosition: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bar: {
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.BlueLight60,
  },
  barText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
