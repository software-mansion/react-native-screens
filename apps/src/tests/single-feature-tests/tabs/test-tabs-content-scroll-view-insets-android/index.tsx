import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScrollViewMarker } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  type TabRouteConfig,
  TabsContainerWithHostConfigContext,
  useTabsHostConfig,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type List = 'first child' | 'marked';

const MIDDLE_ROW_COUNT = 24;

const ANDROID_OPTIONS = {
  ...DEFAULT_TAB_ROUTE_OPTIONS.android,
  // The rows have to be visible behind the tab bar.
  standardAppearance: { tabBarBackgroundColor: Colors.WhiteTransparentDark },
};

function routeConfig(name: string, title: string, list: List): TabRouteConfig {
  return {
    name,
    element: <ListScreen list={list} />,
    options: {
      title,
      // The tab has to inset the list without a SafeAreaView around it.
      safeAreaConfiguration: { edges: { bottom: 'off' } },
      android: ANDROID_OPTIONS,
    },
  };
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  routeConfig('FirstChildList', 'First child', 'first child'),
  routeConfig('MarkedList', 'Marked', 'marked'),
];

function ListScreen({ list }: { list: List }) {
  const { routeKey, setRouteOptions } = useTabsNavigationContext();
  const { hostConfig, updateHostConfig } = useTabsHostConfig();
  const [adjustsInsets, setAdjustsInsets] = useState(true);

  const handleAdjustsInsetsChange = (value: boolean) => {
    setAdjustsInsets(value);
    setRouteOptions(routeKey, {
      android: {
        ...ANDROID_OPTIONS,
        automaticallyAdjustsContentScrollViewInsets: value,
      },
    });
  };

  const scrollView = (
    <ScrollView style={styles.scrollView}>
      <Text style={[styles.row, styles.edgeRow]}>first row</Text>
      <View style={styles.panel}>
        <SettingsSwitch
          label="tabBarHidden"
          value={hostConfig.tabBarHidden ?? false}
          onValueChange={value => updateHostConfig({ tabBarHidden: value })}
        />
        <SettingsSwitch
          label="adjusts insets"
          value={adjustsInsets}
          onValueChange={handleAdjustsInsetsChange}
        />
      </View>
      {Array.from({ length: MIDDLE_ROW_COUNT }).map((_, index) => (
        <Text key={index} style={styles.row}>{`row ${index + 2}`}</Text>
      ))}
      <Text style={[styles.row, styles.edgeRow]}>last row</Text>
    </ScrollView>
  );

  // React Native mounts the children of a view with only a background next to
  // that view, so the screen has `collapsable={false}` to hold the scroll view.
  return (
    <View style={styles.screen} collapsable={false}>
      {list === 'marked' ? (
        <>
          {/* The scroll view is not on the path of first descendants. */}
          <View collapsable={false} />
          <ScrollViewMarker style={styles.fill}>{scrollView}</ScrollViewMarker>
        </>
      ) : (
        scrollView
      )}
    </View>
  );
}

function TestTabsContentScrollViewInsetsAndroid() {
  return <TabsContainerWithHostConfigContext routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(
  TestTabsContentScrollViewInsetsAndroid,
  scenarioDescription,
);

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.PurpleLight40,
  },
  panel: {
    paddingVertical: 8,
    gap: 8,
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
