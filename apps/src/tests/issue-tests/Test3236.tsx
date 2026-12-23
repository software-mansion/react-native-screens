import React, { useState } from 'react';

import { TabsHostTabBarControllerModeIOS } from 'react-native-screens';
import ConfigWrapperContext, {
  type Configuration,
  DEFAULT_GLOBAL_CONFIGURATION,
} from '@apps/shared/containers/tabs/ConfigWrapperContext';
import {
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { Text } from 'react-native';
import { Button } from '@apps/shared';

function makeTab(
  title: string,
  controllerMode: TabsHostTabBarControllerModeIOS,
  setControllerMode: (mode: TabsHostTabBarControllerModeIOS) => void,
) {
  return (
    <CenteredLayoutView>
      <Text>{title}</Text>
      <Button
        title={`Change mode (currently ${controllerMode})`}
        onPress={() => {
          switch (controllerMode) {
            case 'automatic':
              setControllerMode('tabBar');
              break;
            case 'tabBar':
              setControllerMode('tabSidebar');
              break;
            default:
              setControllerMode('automatic');
              break;
          }
        }}
      />
    </CenteredLayoutView>
  );
}

function App() {
  const [config, setConfig] = React.useState<Configuration>(
    DEFAULT_GLOBAL_CONFIGURATION,
  );

  const [controllerMode, setControllerMode] =
    useState<TabsHostTabBarControllerModeIOS>('automatic');

  const TAB_CONFIGS: TabRouteConfig[] = [
    {
      name: 'Tab1',
      element: makeTab('Tab 1', controllerMode, setControllerMode),
      options: {
        tabBarItemTitle: 'Tab 1',
        ios: {
          tabBarItemIcon: {
            type: 'sfSymbol',
            name: 'sun.max',
          },
        },
        android: {
          tabBarItemIcon: {
            type: 'drawableResource',
            name: 'sunny',
          },
        },
      },
    },
    {
      name: 'Tab2',
      element: makeTab('Tab 2', controllerMode, setControllerMode),
      options: {
        tabBarItemTitle: 'Tab 2',
        ios: {
          tabBarItemIcon: {
            type: 'sfSymbol',
            name: 'snow',
          },
        },
        android: {
          tabBarItemIcon: {
            type: 'drawableResource',
            name: 'mode_cool',
          },
        },
      },
    },
  ];

  return (
    <ConfigWrapperContext.Provider
      value={{
        config,
        setConfig,
      }}>
      <TabsContainer
        routeConfigs={TAB_CONFIGS}
        ios={{
          tabBarControllerMode: controllerMode,
        }}
      />
    </ConfigWrapperContext.Provider>
  );
}

export default App;
