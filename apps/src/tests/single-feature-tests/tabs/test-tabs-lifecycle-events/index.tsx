import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainer,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { ToastProvider, useToast } from '@apps/shared/';
import { Colors } from '@apps/shared/styling';

function TabScreen() {
  const { routeKey } = useTabsNavigationContext();

  return (
    <CenteredLayoutView testID={`tabContent-${routeKey}`}>
      <Text style={styles.tabLabel} testID={`tabLabel-${routeKey}`}>
        {routeKey}
      </Text>
      <Text style={styles.tabHint}>
        Switch tabs to trigger lifecycle events
      </Text>
    </CenteredLayoutView>
  );
}

function AppContents() {
  const toast = useToast();

  const makeCallbacks = useCallback(
    (tabName: string) => ({
      onWillAppear: () =>
        toast.push({
          message: `${tabName}: onWillAppear`,
          backgroundColor: Colors.GreenLight100,
        }),
      onDidAppear: () =>
        toast.push({
          message: `${tabName}: onDidAppear`,
          backgroundColor: Colors.BlueLight100,
        }),
      onWillDisappear: () =>
        toast.push({
          message: `${tabName}: onWillDisappear`,
          backgroundColor: Colors.NavyLight60,
        }),
      onDidDisappear: () =>
        toast.push({
          message: `${tabName}: onDidDisappear`,
          backgroundColor: Colors.NavyLight100,
        }),
    }),
    [toast],
  );

  const TAB_CONFIGS = useMemo<TabRouteConfig[]>(
    () => [
      {
        name: 'TabA',
        element: <TabScreen />,
        options: {
          ...DEFAULT_TAB_ROUTE_OPTIONS,
          tabBarItemTestID: 'tab-a-item',
          tabBarItemAccessibilityLabel: 'Tab A',
          tabBarItemTitle: 'Tab A',
          ...makeCallbacks('TabA'),
        },
      },
      {
        name: 'TabB',
        element: <TabScreen />,
        options: {
          ...DEFAULT_TAB_ROUTE_OPTIONS,
          tabBarItemTestID: 'tab-b-item',
          tabBarItemAccessibilityLabel: 'Tab B',
          tabBarItemTitle: 'Tab B',
          ...makeCallbacks('TabB'),
        },
      },
      {
        name: 'TabC',
        element: <TabScreen />,
        options: {
          ...DEFAULT_TAB_ROUTE_OPTIONS,
          tabBarItemTestID: 'tab-c-item',
          tabBarItemAccessibilityLabel: 'Tab C',
          tabBarItemTitle: 'Tab C',
          ...makeCallbacks('TabC'),
        },
      },
    ],
    [makeCallbacks],
  );

  return <TabsContainer routeConfigs={TAB_CONFIGS} />;
}

function TestTabsLifecycleEvents() {
  return (
    <ToastProvider anchorSide="top">
      <AppContents />
    </ToastProvider>
  );
}

export default createScenario(TestTabsLifecycleEvents, scenarioDescription);

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tabHint: {
    color: '#666',
    fontSize: 13,
    textAlign: 'center',
  },
});
