import React from 'react';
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
  type TabRouteConfig,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
} from '@apps/shared/containers/tabs';
import { Button, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const ROW_COUNT = 40;

function ListScreen({ canPush = false }: { canPush?: boolean }) {
  const { hostConfig, updateHostConfig } = useTabsHostConfig();
  const { push } = useStackNavigationContext();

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
        {canPush && (
          <Button
            title="Push the screen with a collapsing header"
            onPress={() => push('Collapsing')}
            testID="push-collapsing-button"
          />
        )}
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

const STACK_ROUTE_CONFIGS: StackRouteConfig[] = [
  {
    name: 'List',
    element: <ListScreen canPush />,
    options: {
      headerConfig: { title: 'Stack header' },
    },
  },
  {
    name: 'Collapsing',
    element: <ListScreen />,
    options: {
      headerConfig: {
        title: 'Collapsing header',
        android: {
          type: 'large',
          scrollFlagScroll: true,
          scrollFlagExitUntilCollapsed: true,
        },
      },
    },
  },
];

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Stack',
    element: <StackContainer routeConfigs={STACK_ROUTE_CONFIGS} />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Stack',
      safeAreaConfiguration: { edges: { bottom: 'additive' } },
    },
  },
];

function TestStackTabsTabBarHideOnScrollStackInTabsAndroid() {
  return (
    <TabsContainerWithHostConfigContext
      routeConfigs={ROUTE_CONFIGS}
      android={{ tabBarHideOnScroll: true }}
    />
  );
}

export default createScenario(
  TestStackTabsTabBarHideOnScrollStackInTabsAndroid,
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
});
