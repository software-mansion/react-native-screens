import React, { createContext, useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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

type Header = 'overlay' | 'inline' | 'inline, large';

const HEADERS: Header[] = ['overlay', 'inline', 'inline, large'];

const HEADER_TITLE = 'Stack header';
const MIDDLE_ROW_COUNT = 24;

const HeaderContext = createContext<{
  header: Header;
  setHeader: (header: Header) => void;
}>({ header: 'overlay', setHeader: () => {} });

const NESTED_STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'ListInNestedStack',
    element: <ListScreen />,
    options: { headerConfig: { hidden: true } },
  },
];

function tabRouteConfig(
  name: string,
  title: string,
  element: React.ReactElement,
): TabRouteConfig {
  return {
    name,
    element,
    options: {
      title,
      // The containers have to inset the list without a SafeAreaView around it.
      safeAreaConfiguration: { edges: { bottom: 'off' } },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        // The rows have to be visible behind the tab bar.
        standardAppearance: {
          tabBarBackgroundColor: Colors.WhiteTransparentDark,
        },
      },
    },
  };
}

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  tabRouteConfig('List', 'List', <ListScreen />),
  tabRouteConfig(
    'NestedStack',
    'Nested stack',
    <StackContainer routeConfigs={NESTED_STACK_ROUTE_CONFIGS} />,
  ),
];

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
  const { header } = useContext(HeaderContext);
  const { setRouteOptions, routeKey } = useStackNavigationContext();

  useEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: HEADER_TITLE,
        android: {
          layoutMode: header === 'overlay' ? 'overlay' : 'inline',
          type: header === 'inline, large' ? 'large' : 'small',
        },
      },
    });
  }, [header, setRouteOptions, routeKey]);

  return <TabsContainer routeConfigs={TAB_ROUTE_CONFIGS} />;
}

function ListScreen() {
  const { header, setHeader } = useContext(HeaderContext);

  return (
    <ScrollView style={styles.scrollView} nestedScrollEnabled>
      <Text style={[styles.row, styles.edgeRow]}>first row</Text>
      <View style={styles.panel}>
        <SettingsPicker<Header>
          label="header"
          value={header}
          onValueChange={setHeader}
          items={HEADERS}
          closeOnSelect
        />
      </View>
      {Array.from({ length: MIDDLE_ROW_COUNT }).map((_, index) => (
        <Text key={index} style={styles.row}>{`row ${index + 2}`}</Text>
      ))}
      <Text style={[styles.row, styles.edgeRow]}>last row</Text>
    </ScrollView>
  );
}

function TestStackTabsTabsInStackContentScrollViewInsetsAndroid() {
  const [header, setHeader] = useState<Header>('overlay');

  return (
    <HeaderContext.Provider value={{ header, setHeader }}>
      <StackContainer routeConfigs={ROUTE_CONFIGS} />
    </HeaderContext.Provider>
  );
}

export default createScenario(
  TestStackTabsTabsInStackContentScrollViewInsetsAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: Colors.PurpleLight40,
  },
  panel: {
    paddingVertical: 8,
    backgroundColor: Colors.YellowLight40,
  },
  row: {
    height: 56,
    paddingHorizontal: 16,
    textAlignVertical: 'center',
    fontSize: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.GreenLight100,
    backgroundColor: Colors.White,
  },
  edgeRow: {
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
