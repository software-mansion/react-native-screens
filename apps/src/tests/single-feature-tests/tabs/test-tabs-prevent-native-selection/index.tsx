import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '../../../shared/helpers';
import { Button, Text, View } from 'react-native';
import {
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
  useTabsNavigationContext,
  TabsContainerWithHostConfigContext,
  TabRouteOptions,
} from '../../../../shared/containers/tabs';
import { CenteredLayoutView } from '../../../../shared/CenteredLayoutView';
import { ToastProvider, useToast } from '../../../../shared/';
import { Colors } from '@apps/shared/styling';

function ContentView() {
  const nav = useTabsNavigationContext();

  const preventsNativeSelection =
    nav.routeOptions.preventsNativeSelection ?? false;

  return (
    <CenteredLayoutView testID="tab-bar-prevent-native-selection-view">
      <Text
        style={{ fontWeight: 'bold', textAlign: 'center' }}
        testID="screen-name-label">
        {nav.routeKey}
      </Text>
      <Text
        style={{ textAlign: 'center' }}
        testID="prevent-native-selection-state">
        preventsNativeSelection: {JSON.stringify(preventsNativeSelection)}
      </Text>
      <Button
        title="Toggle preventsNativeSelection"
        onPress={() =>
          nav.setRouteOptions(nav.routeKey, {
            preventsNativeSelection: !preventsNativeSelection,
          })
        }
        testID="prevent-native-selection-button"
      />
      <TabsNavigationButtons />
    </CenteredLayoutView>
  );
}

function TabsNavigationButtons() {
  const nav = useTabsNavigationContext();

  return (
    <View>
      <Button
        title="Select First"
        onPress={() => nav.selectTab('First')}
        testID="first-button"
      />
      <Button
        title="Select Second"
        onPress={() => nav.selectTab('Second')}
        testID="second-button"
      />
      <Button
        title="Select Third"
        onPress={() => nav.selectTab('Third')}
        testID="third-button"
      />
      <Button
        title="Select Fourth"
        onPress={() => nav.selectTab('Fourth')}
        testID="fourth-button"
      />
      <Button
        title="Select Fifth"
        onPress={() => nav.selectTab('Fifth')}
        testID="fifth-button"
      />
      <Button
        title="Select Sixth"
        onPress={() => nav.selectTab('Sixth')}
        testID="sixth-button"
      />
    </View>
  );
}
const ROUTE_OPTIONS: TabRouteOptions = {
  ...DEFAULT_TAB_ROUTE_OPTIONS,
  android: {
    ...DEFAULT_TAB_ROUTE_OPTIONS.android,
    standardAppearance: {
      // Without 'labeled', Android hides labels on all unselected tabs (auto mode with 6 tabs),
      // making it hard to identify tabs when executing the scenario.
      tabBarItemTitleVisibilityMode: 'labeled',
    },
  },
};

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'First',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'First',
      tabBarItemTestID: 'First',
    },
  },
  {
    name: 'Second',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'Second',
      tabBarItemTestID: 'Second',
    },
  },
  {
    name: 'Third',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'Third',
      tabBarItemTestID: 'Third',
    },
  },
  {
    name: 'Fourth',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'Fourth',
      tabBarItemTestID: 'Fourth',
    },
  },
  {
    name: 'Fifth',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'Fifth',
      tabBarItemTestID: 'Fifth',
    },
  },
  {
    name: 'Sixth',
    element: <ContentView />,
    options: {
      ...ROUTE_OPTIONS,
      tabBarItemTitle: 'Sixth',
      tabBarItemTestID: 'Sixth',
    },
  },
];

function TestTabsPreventNativeSelection() {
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
      // 'tabSidebar' enables the sidebar layout on iPad, allowing the iPad-specific
      // section of the scenario to be executed.
      ios={{ tabBarControllerMode: 'tabSidebar' }}
      onTabSelectionPrevented={event => {
        const message = `onTabSelectionPrevented: ${event.nativeEvent.preventedScreenKey}`;
        console.warn(message);
        toast.push({
          message: message,
          backgroundColor: Colors.GreenLight60,
        });
      }}
    />
  );
}

export default createScenario(
  TestTabsPreventNativeSelection,
  scenarioDescription,
);
