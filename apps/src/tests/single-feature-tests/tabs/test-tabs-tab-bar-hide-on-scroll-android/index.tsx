import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  type TabRouteConfig,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { Button, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const ROW_COUNT = 40;

function ListScreen() {
  const { hostConfig, updateHostConfig } = useTabsHostConfig();
  const { selectTab } = useTabsNavigationContext();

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
        <Button
          title="Select the Static tab"
          onPress={() => selectTab('Static')}
          testID="select-static-tab-button"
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

function StaticScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>This tab has no scroll view.</Text>
    </View>
  );
}

const TAB_OPTIONS = {
  ...DEFAULT_TAB_ROUTE_OPTIONS,
  safeAreaConfiguration: {
    edges: { top: 'additive', bottom: 'additive' },
  },
} as const;

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'List',
    element: <ListScreen />,
    options: { ...TAB_OPTIONS, title: 'List' },
  },
  {
    name: 'Static',
    element: <StaticScreen />,
    options: { ...TAB_OPTIONS, title: 'Static' },
  },
];

function TestTabsTabBarHideOnScrollAndroid() {
  return (
    <TabsContainerWithHostConfigContext
      routeConfigs={ROUTE_CONFIGS}
      android={{ tabBarHideOnScroll: true }}
    />
  );
}

export default createScenario(
  TestTabsTabBarHideOnScrollAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  panel: {
    paddingVertical: 8,
    gap: 8,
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
  label: {
    margin: 16,
    fontSize: 16,
  },
});
