import React, { useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  View,
  type LayoutRectangle,
} from 'react-native';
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

const TAB_SCREEN_ID = 'tab-screen';

type OffOrOn = 'off' | 'on';

const OFF_OR_ON: OffOrOn[] = ['off', 'on'];

// Loses its count when it is mounted again.
function Counter() {
  const [count, setCount] = useState(0);

  return (
    <>
      <Text style={styles.readout}>{`count: ${count}`}</Text>
      <Button title="Count" onPress={() => setCount(count + 1)} />
    </>
  );
}

function PropChangeScreen() {
  const [underHeader, setUnderHeader] = useState<OffOrOn>('off');

  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  const applied =
    safeAreaView && content
      ? {
          top: Math.round(content.y),
          bottom: Math.round(safeAreaView.height - content.y - content.height),
        }
      : undefined;

  return (
    <View style={styles.screen}>
      <SafeAreaView
        providerId={underHeader === 'on' ? TAB_SCREEN_ID : undefined}
        edges={{ top: 'additive', bottom: 'additive' }}
        style={styles.safeAreaView}
        onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
        <View
          style={styles.content}
          onLayout={e => setContent(e.nativeEvent.layout)}>
          <Text style={styles.readout}>content top</Text>
          <View style={styles.group}>
            <Text style={styles.readout}>
              {applied
                ? `applied: top ${applied.top} bottom ${applied.bottom}`
                : '…'}
            </Text>
            <Counter />
            <SettingsPicker<OffOrOn>
              label="Under the header"
              value={underHeader}
              onValueChange={setUnderHeader}
              items={OFF_OR_ON}
              closeOnSelect
            />
          </View>
          <Text style={styles.readout}>content bottom</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'PropChange',
    element: <PropChangeScreen />,
    options: {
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
      // The scenario brings its own SafeAreaView.
      safeAreaConfiguration: { edges: { bottom: 'off' } },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: { tabBarBackgroundColor: 'transparent' },
      },
    },
  },
];

function TestSavProviderIdPropChange() {
  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

export default createScenario(TestSavProviderIdPropChange, scenarioDescription);

const styles = StyleSheet.create({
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
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  group: {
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
