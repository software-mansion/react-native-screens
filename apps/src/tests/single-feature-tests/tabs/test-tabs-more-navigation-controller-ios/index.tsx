import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Button, Text, View, type NativeSyntheticEvent } from 'react-native';
import {
  TabsContainerWithHostConfigContext,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { ToastProvider, useToast } from '@apps/shared/';
import { Colors } from '@apps/shared/styling';
import type {
  TabsHostMoreTabSelectEventIOS,
  TabsHostTabSelectEvent,
} from 'react-native-screens';

function ContentView() {
  const { routeKey } = useTabsNavigationContext();
  return (
    <CenteredLayoutView>
      <Text style={{ fontWeight: 'bold', textAlign: 'center' }}>
        {routeKey}
      </Text>
      <TabsNavigationButtons />
    </CenteredLayoutView>
  );
}

function TabsNavigationButtons() {
  const nav = useTabsNavigationContext();

  return (
    <View>
      <Button title="Select First" onPress={() => nav.selectTab('First')} />
      <Button title="Select Second" onPress={() => nav.selectTab('Second')} />
      <Button title="Select Third" onPress={() => nav.selectTab('Third')} />
      <Button title="Select Fourth" onPress={() => nav.selectTab('Fourth')} />
      <Button title="Select Fifth" onPress={() => nav.selectTab('Fifth')} />
      <Button title="Select Sixth" onPress={() => nav.selectTab('Sixth')} />
    </View>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'First',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'First' },
  },
  {
    name: 'Second',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Second' },
  },
  {
    name: 'Third',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Third' },
  },
  {
    name: 'Fourth',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Fourth' },
  },
  {
    name: 'Fifth',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Fifth' },
  },
  {
    name: 'Sixth',
    element: <ContentView />,
    options: { ...DEFAULT_TAB_ROUTE_OPTIONS, tabBarItemTitle: 'Sixth' },
  },
];

function TestTabsMoreNavigationController() {
  return (
    <ToastProvider>
      <AppContents />
    </ToastProvider>
  );
}

function AppContents() {
  const toast = useToast();

  return (
    <TabsContainerWithHostConfigContext
      routeConfigs={ROUTE_CONFIGS}
      ios={{
        onMoreTabSelect: (
          event: NativeSyntheticEvent<TabsHostMoreTabSelectEventIOS>,
        ) => {
          const message = `onMoreTabSelect: ${JSON.stringify(
            event.nativeEvent,
            undefined,
            2,
          )}`;
          console.warn(message);
          toast.push({
            message: 'onMoreTabSelect',
            backgroundColor: Colors.GreenLight60,
          });
        },
      }}
      onTabSelect={(event: NativeSyntheticEvent<TabsHostTabSelectEvent>) => {
        toast.push({
          backgroundColor: Colors.BlueLight100,
          message: `onTabSelect: ${JSON.stringify(
            event.nativeEvent.selectedScreenKey,
          )}`,
        });
      }}
    />
  );
}

export default createScenario(
  TestTabsMoreNavigationController,
  scenarioDescription,
);
