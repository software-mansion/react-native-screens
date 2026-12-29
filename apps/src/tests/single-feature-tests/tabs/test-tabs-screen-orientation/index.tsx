import { SettingsPicker } from '@apps/shared/SettingsPicker';
import React from 'react';
import { ScrollView } from 'react-native';
import { DummyScreen } from '@apps/tests/shared/DummyScreens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainer,
  type TabRouteConfig,
  useTabsNavigationContext,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';

function ConfigScreen() {
  const { routeKey, routeOptions, setRouteOptions } =
    useTabsNavigationContext();

  return (
    <ScrollView style={{ padding: 40 }}>
      <SettingsPicker
        label="orientation"
        items={['portrait', 'landscape', 'undefined']}
        value={routeOptions.orientation ?? 'undefined'}
        onValueChange={value =>
          setRouteOptions(routeKey, {
            orientation: value === 'undefined' ? undefined : value,
          })
        }
      />
    </ScrollView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab1',
    element: <ConfigScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Tab1',
    },
  },
  {
    name: 'Tab2',
    element: <DummyScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Tab2',
    },
  },
];

function TestTabsScreenOrientation() {
  return <TabsContainer routeConfigs={ROUTE_CONFIGS} />;
}

export default createScenario(TestTabsScreenOrientation, scenarioDescription);
