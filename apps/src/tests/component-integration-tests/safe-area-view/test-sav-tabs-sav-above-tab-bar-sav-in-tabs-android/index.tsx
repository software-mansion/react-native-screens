import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  type TabRouteConfig,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
} from '@apps/shared/containers/tabs';
import { SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const ROW_COUNT = 40;

function TabScreen() {
  const { hostConfig, updateHostConfig } = useTabsHostConfig();
  const [safeAreaHeight, setSafeAreaHeight] = useState<number>();
  const [buttonAreaHeight, setButtonAreaHeight] = useState<number>();

  const appliedBottom =
    safeAreaHeight === undefined || buttonAreaHeight === undefined
      ? undefined
      : safeAreaHeight - buttonAreaHeight;

  return (
    <View style={styles.screen}>
      <View style={styles.panel}>
        <Text style={styles.readout} testID="applied-bottom">
          {`applied bottom: ${formatInset(appliedBottom)}`}
        </Text>
        <SettingsSwitch
          label="tabBarHideOnScroll"
          value={hostConfig.android?.tabBarHideOnScroll ?? false}
          onValueChange={value =>
            updateHostConfig({ android: { tabBarHideOnScroll: value } })
          }
          testID="tab-bar-hide-on-scroll-switch"
        />
        <SettingsSwitch
          label="tabBarHidden"
          value={hostConfig.tabBarHidden ?? false}
          onValueChange={value => updateHostConfig({ tabBarHidden: value })}
          testID="tab-bar-hidden-switch"
        />
      </View>
      <View style={styles.content}>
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
        <SafeAreaView
          edges={{ bottom: 'additive' }}
          style={styles.overlay}
          onLayout={e => setSafeAreaHeight(e.nativeEvent.layout.height)}>
          <View
            style={styles.buttonArea}
            onLayout={e => setButtonAreaHeight(e.nativeEvent.layout.height)}>
            <View style={styles.button} testID="button">
              <Text style={styles.buttonLabel}>+</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </View>
  );
}

function formatInset(inset: number | undefined) {
  return inset === undefined ? '…' : Math.round(inset);
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'List',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'List',
      // The scenario brings its own SafeAreaView for the bottom edge.
      safeAreaConfiguration: { edges: { top: 'additive', bottom: 'off' } },
    },
  },
];

function TestSavTabsSavAboveTabBarSavInTabsAndroid() {
  return (
    <TabsContainerWithHostConfigContext
      routeConfigs={ROUTE_CONFIGS}
      android={{ tabBarHideOnScroll: true }}
    />
  );
}

export default createScenario(
  TestSavTabsSavAboveTabBarSavInTabsAndroid,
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
  readout: {
    marginHorizontal: 10,
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
  content: {
    flex: 1,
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
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
  },
  buttonArea: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.BlueLight100,
  },
  buttonLabel: {
    fontSize: 28,
    color: 'white',
  },
});
