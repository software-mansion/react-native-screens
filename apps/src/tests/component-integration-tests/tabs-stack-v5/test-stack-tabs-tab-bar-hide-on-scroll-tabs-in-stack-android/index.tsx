import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  type StackRouteConfig,
} from '@apps/shared/containers/stack';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  type TabRouteConfig,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
} from '@apps/shared/containers/tabs';
import { SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const ROW_COUNT = 40;

function ListScreen() {
  const { hostConfig, updateHostConfig } = useTabsHostConfig();

  return (
    <View style={styles.screen}>
      <View style={styles.panel}>
        <SettingsSwitch
          label="tabBarHideOnScroll"
          value={hostConfig.android?.tabBarHideOnScroll ?? false}
          onValueChange={value =>
            updateHostConfig({ android: { tabBarHideOnScroll: value } })
          }
          testID="tab-bar-hide-on-scroll-switch"
        />
      </View>
      <ScrollView
        style={styles.scrollView}
        nestedScrollEnabled
        testID="list-scroll-view">
        <Text style={[styles.row, styles.edgeRow]}>first row</Text>
        {Array.from({ length: ROW_COUNT }).map((_, index) => (
          <Text key={index} style={styles.row}>{`row ${index + 2}`}</Text>
        ))}
        <Text style={[styles.row, styles.edgeRow]}>last row</Text>
      </ScrollView>
    </View>
  );
}

const TAB_ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'List',
    element: <ListScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'List',
      safeAreaConfiguration: { edges: { bottom: 'additive' } },
    },
  },
];

const ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'Tabs',
    element: (
      <TabsContainerWithHostConfigContext
        routeConfigs={TAB_ROUTE_CONFIGS}
        android={{ tabBarHideOnScroll: true }}
      />
    ),
    options: {
      headerConfig: {
        title: 'Stack header',
        android: {
          type: 'large',
          scrollFlagScroll: true,
          scrollFlagExitUntilCollapsed: true,
        },
      },
    },
  },
];

function TestStackTabsTabBarHideOnScrollTabsInStackAndroid() {
  return <StackContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestStackTabsTabBarHideOnScrollTabsInStackAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  panel: {
    paddingVertical: 8,
    backgroundColor: Colors.YellowLight40,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.PurpleLight40,
  },
  row: {
    height: 56,
    paddingHorizontal: 16,
    textAlignVertical: 'center',
    fontSize: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.GreenLight100,
    backgroundColor: 'white',
  },
  edgeRow: {
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
