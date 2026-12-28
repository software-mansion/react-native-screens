import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const NEAREST = 'nearest';
const STACK_SCREEN_ID = 'stack-screen';
const TAB_SCREEN_ID = 'tab-screen';

const PROVIDERS = [NEAREST, STACK_SCREEN_ID, TAB_SCREEN_ID];

// The distance from the start of the scroll content to the tested view.
const SPACE_ABOVE = 10;

function ScrollScreen() {
  const [provider, setProvider] = useState(NEAREST);
  const [top, setTop] = useState<number>();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.spaceAbove} />
        <SafeAreaView
          providerId={provider === NEAREST ? undefined : provider}
          edges={{ top: 'additive' }}
          style={styles.safeAreaView}>
          <View
            style={styles.content}
            onLayout={e => setTop(Math.round(e.nativeEvent.layout.y))}>
            <Text style={styles.readout}>content top</Text>
          </View>
        </SafeAreaView>
        <View style={styles.rest}>
          <Text style={styles.readout}>the rest of the scroll content</Text>
        </View>
      </ScrollView>
      <SafeAreaView edges={{ bottom: 'additive' }} style={styles.controls}>
        <Text style={styles.readout}>
          {top === undefined ? '…' : `applied: top ${top}`}
        </Text>
        <SettingsPicker
          label="Provider"
          value={provider}
          onValueChange={setProvider}
          items={PROVIDERS}
          closeOnSelect
        />
      </SafeAreaView>
    </View>
  );
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Scroll',
    element: <ScrollScreen />,
    options: {
      safeAreaProviderId: STACK_SCREEN_ID,
      // The scroll view starts under the header on both platforms.
      android: { automaticallyAdjustsContentScrollViewInsets: false },
      headerConfig: {
        title: 'Stack header',
        android: { layoutMode: 'overlay', backgroundColor: 'transparent' },
      },
    },
  },
];

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab',
    element: <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Tab',
      safeAreaProviderId: TAB_SCREEN_ID,
    },
  },
];

function TestSavProviderIdScroll() {
  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

export default createScenario(TestSavProviderIdScroll, scenarioDescription);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.BlueLight20,
  },
  spaceAbove: {
    height: SPACE_ABOVE,
  },
  safeAreaView: {
    flex: 0,
    height: 240,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    backgroundColor: 'white',
  },
  rest: {
    height: 1200,
    padding: 8,
    backgroundColor: Colors.BlueLight40,
  },
  controls: {
    flex: 0,
    padding: 8,
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
