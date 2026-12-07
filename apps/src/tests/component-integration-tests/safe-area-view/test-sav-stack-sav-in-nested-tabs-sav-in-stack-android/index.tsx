import React, { createContext, useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type LayoutMode = 'inline' | 'overlay';

const LAYOUT_MODES: LayoutMode[] = ['inline', 'overlay'];

const HEADER_TITLE = 'Stack header';

const HeaderContext = createContext<{
  layoutMode: LayoutMode;
  setLayoutMode: (layoutMode: LayoutMode) => void;
}>({ layoutMode: 'overlay', setLayoutMode: () => {} });

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = ['First', 'Second'].map(name => ({
  name,
  element: <TabScreen />,
  options: {
    ...DEFAULT_TAB_ROUTE_OPTIONS,
    title: name,
    // The scenario brings its own SafeAreaView.
    safeAreaConfiguration: { edges: { bottom: 'off' } },
  },
}));

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Tabs',
    element: <TabsInStackScreen />,
    options: {
      headerConfig: {
        title: HEADER_TITLE,
        android: { layoutMode: 'overlay' },
      },
    },
  },
];

function TabsInStackScreen() {
  const { layoutMode } = useContext(HeaderContext);
  const { setRouteOptions, routeKey } = useStackNavigationContext();

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: { title: HEADER_TITLE, android: { layoutMode } },
    });
  }, [layoutMode, setRouteOptions, routeKey]);

  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

function TabScreen() {
  const { layoutMode, setLayoutMode } = useContext(HeaderContext);
  const [safeAreaHeight, setSafeAreaHeight] = useState<number>();
  const [panel, setPanel] = useState<{ y: number; height: number }>();

  const appliedBottom =
    safeAreaHeight === undefined || panel === undefined
      ? undefined
      : safeAreaHeight - panel.y - panel.height;

  return (
    <SafeAreaView
      edges={{ top: 'additive', bottom: 'additive' }}
      style={styles.screen}
      onLayout={e => setSafeAreaHeight(e.nativeEvent.layout.height)}>
      <View style={styles.panel} onLayout={e => setPanel(e.nativeEvent.layout)}>
        <Text style={styles.readout} testID="applied-top">
          {`applied top: ${formatInset(panel?.y)}`}
        </Text>
        <Text style={styles.readout} testID="applied-bottom">
          {`applied bottom: ${formatInset(appliedBottom)}`}
        </Text>
        <SettingsPicker<LayoutMode>
          label="header layoutMode"
          value={layoutMode}
          onValueChange={setLayoutMode}
          items={LAYOUT_MODES}
        />
      </View>
    </SafeAreaView>
  );
}

function formatInset(inset: number | undefined) {
  return inset === undefined ? '…' : Math.round(inset);
}

function TestSavStackSavInNestedTabsSavInStackAndroid() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('overlay');

  return (
    <HeaderContext.Provider value={{ layoutMode, setLayoutMode }}>
      <StackContainer routeConfigs={ROUTE_CONFIGS} />
    </HeaderContext.Provider>
  );
}

export default createScenario(
  TestSavStackSavInNestedTabsSavInStackAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  panel: {
    flex: 1,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: Colors.YellowLight40,
  },
  readout: {
    marginHorizontal: 10,
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
