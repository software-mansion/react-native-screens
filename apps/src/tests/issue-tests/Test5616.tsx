import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text } from 'react-native';
import {
  DEFAULT_TAB_ROUTE_OPTIONS,
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5616
//
// Scroll a tab down until its large title collapses, then tap the selected tab
// again. On iOS the list used to stop under the collapsed bar, so the large
// title (and a search bar that hides on scroll) stayed hidden.
// Expected: Row 0 is at the top, below the expanded large title and, on the
// "Search" tab, the search bar. The "Small" tab has neither and is a control.

const Stack = createNativeStackNavigator();

function List({ name }: { name: string }) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      testID={`${name}-scrollview`}>
      {Array.from({ length: 60 }, (_, i) => (
        <Text key={i} style={styles.row} testID={`${name}-row-${i}`}>
          Row {i}
        </Text>
      ))}
    </ScrollView>
  );
}

function createTab(
  name: string,
  screenOptions: NativeStackNavigationOptions,
): TabRouteConfig {
  return {
    name,
    element: (
      <NavigationContainer>
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name={name}>{() => <List name={name} />}</Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    ),
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: name,
      tabBarItemTestID: `${name}-tab-item`,
      tabBarItemAccessibilityLabel: `${name}-tab-item-label`,
    },
  };
}

const TAB_CONFIGS: TabRouteConfig[] = [
  createTab('Large', { headerLargeTitleEnabled: true }),
  createTab('Search', {
    headerLargeTitleEnabled: true,
    headerSearchBarOptions: {
      placement: 'stacked',
      hideWhenScrolling: true,
    },
  }),
  createTab('Small', {}),
];

export default function App() {
  return <TabsContainer routeConfigs={TAB_CONFIGS} />;
}

const styles = StyleSheet.create({
  row: {
    padding: 16,
  },
});
